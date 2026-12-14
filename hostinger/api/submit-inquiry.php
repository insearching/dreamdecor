<?php
declare(strict_types=1);

const MAX_FILES = 3;
const MAX_FILE_BYTES = 5242880;
const MAX_TOTAL_BYTES = 12582912;
const RATE_WINDOW_SECONDS = 600;
const RATE_LIMIT = 5;
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwVjMXJY3ZloaQbU_GQQ4nC1c9AlhnBN7CoPJTeO4HD4xwYz6ygfWfFc8F12qQN1Bab/exec';
const VIEW_BASE_URL = '';

$storageRoot = getenv('DREAMDECOR_PRIVATE_STORAGE') ?: dirname(__DIR__) . '/private-storage';
$appsScriptUrl = getenv('DREAMDECOR_APPS_SCRIPT_URL') ?: APPS_SCRIPT_URL;
$requestId = bin2hex(random_bytes(6));
$startedAt = microtime(true);
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigin = getenv('DREAMDECOR_ALLOWED_ORIGIN') ?: '';
if ($origin !== '' && $origin === $allowedOrigin) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    http_response_code(204);
    exit;
}

function logEvent(string $event, array $context = []): void
{
    error_log('[DreamDecor inquiry] ' . json_encode(['event' => $event] + $context, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
}

function respond(bool $ok, string $message = '', int $status = 200, string $requestId = ''): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    $body = $ok ? ['ok' => true] : ['ok' => false, 'error' => $message];
    if ($requestId !== '') $body['requestId'] = $requestId;
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function cleanup(string $directory): void
{
    if (!is_dir($directory)) return;
    foreach (glob($directory . DIRECTORY_SEPARATOR . '*') ?: [] as $path) {
        if (is_file($path)) @unlink($path);
    }
    @rmdir($directory);
}

function textField(string $name, int $maxLength = 4000): string
{
    $value = trim((string)($_POST[$name] ?? ''));
    if (strlen($value) > $maxLength) respond(false, 'One or more fields are too long.', 422);
    return $value;
}

function validRequestFields(): array
{
    $fields = [];
    foreach (['name', 'email', 'phone', 'contact_method', 'language', 'type', 'date', 'time', 'venue', 'guests', 'tables', 'setting', 'budget', 'links', 'source', 'message', 'submittedAt'] as $name) {
        $fields[$name] = textField($name);
    }
    $fields['decor'] = array_values(array_filter(array_map('trim', (array)($_POST['decor'] ?? []))));
    foreach (['name', 'email', 'phone', 'contact_method', 'language', 'type', 'date', 'time', 'venue', 'guests', 'tables', 'setting', 'budget', 'source'] as $required) {
        if ($fields[$required] === '') respond(false, 'Please complete all required fields.', 422);
    }
    if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL)) respond(false, 'Please check your email address.', 422);
    if (!preg_match('/^\d+$/', $fields['guests']) || !preg_match('/^\d+$/', $fields['tables'])) respond(false, 'Please check the guest and table counts.', 422);
    if ($fields['date'] !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $fields['date'])) respond(false, 'Please check the event date.', 422);
    if ($fields['links'] !== '' && !filter_var($fields['links'], FILTER_VALIDATE_URL)) respond(false, 'Please check the inspiration link.', 422);
    return $fields;
}

function uploadedFiles(): array
{
    $raw = $_FILES['photos'] ?? null;
    if (!$raw) return [];
    $files = [];
    $names = is_array($raw['name'] ?? null) ? $raw['name'] : [$raw['name']];
    foreach ($names as $index => $name) {
        $files[] = [
            'name' => (string)$name,
            'type' => (string)(is_array($raw['type']) ? ($raw['type'][$index] ?? '') : $raw['type']),
            'tmp_name' => (string)(is_array($raw['tmp_name']) ? ($raw['tmp_name'][$index] ?? '') : $raw['tmp_name']),
            'error' => (int)(is_array($raw['error']) ? ($raw['error'][$index] ?? UPLOAD_ERR_NO_FILE) : $raw['error']),
            'size' => (int)(is_array($raw['size']) ? ($raw['size'][$index] ?? 0) : $raw['size']),
        ];
    }
    return array_values(array_filter($files, static fn(array $file): bool => $file['error'] !== UPLOAD_ERR_NO_FILE));
}

function rateLimited(string $storageRoot): bool
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $path = $storageRoot . '/.rate-' . hash('sha256', $ip);
    $state = is_file($path) ? json_decode((string)@file_get_contents($path), true) : null;
    $now = time();
    if (!is_array($state) || $now - (int)($state['started'] ?? 0) >= RATE_WINDOW_SECONDS) $state = ['started' => $now, 'count' => 0];
    $state['count']++;
    @file_put_contents($path, json_encode($state), LOCK_EX);
    return $state['count'] > RATE_LIMIT;
}

function publicViewBase(): string
{
    $configured = getenv('DREAMDECOR_VIEW_BASE_URL') ?: VIEW_BASE_URL;
    if ($configured !== '') {
        if (preg_match('/[?&]token=$/', $configured)) return $configured;
        return rtrim($configured, '?&') . (str_contains($configured, '?') ? '&token=' : '?token=');
    }
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = preg_replace('/[^a-zA-Z0-9.:-]/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
    return $scheme . '://' . $host . '/api/view-file.php?token=';
}

function sendToAppsScript(string $url, array $payload): bool
{
    if ($url === '' || !function_exists('curl_init')) return false;
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        // Apps Script responds to POST requests with a 302 to its execution host.
        // Keep the request as POST when following that redirect so doPost() runs.
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_POSTREDIR => CURL_REDIR_POST_ALL,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json'],
        CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 20,
    ]);
    $body = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    $response = is_string($body) ? json_decode($body, true) : null;
    return $status >= 200 && $status < 300 && is_array($response) && ($response['ok'] ?? false) === true;
}

logEvent('request_started', [
    'requestId' => $requestId,
    'method' => $_SERVER['REQUEST_METHOD'] ?? '',
    'contentType' => $_SERVER['CONTENT_TYPE'] ?? '',
    'contentLength' => (int)($_SERVER['CONTENT_LENGTH'] ?? 0),
    'origin' => $origin,
]);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    logEvent('method_rejected', ['requestId' => $requestId]);
    respond(false, 'Method not allowed.', 405, $requestId);
}
if (!is_dir($storageRoot) && !@mkdir($storageRoot, 0700, true)) {
    logEvent('storage_root_unavailable', ['requestId' => $requestId]);
    respond(false, 'Unable to save inquiry.', 500, $requestId);
}
if (rateLimited($storageRoot)) {
    logEvent('rate_limited', ['requestId' => $requestId]);
    respond(false, 'Too many requests. Please try again later.', 429, $requestId);
}
if ($appsScriptUrl === '') {
    logEvent('apps_script_not_configured', ['requestId' => $requestId]);
    respond(false, 'Inquiry service is not configured.', 503, $requestId);
}
if (!is_dir($storageRoot . '/inquiries') && !@mkdir($storageRoot . '/inquiries', 0700, true)) {
    logEvent('inquiry_storage_unavailable', ['requestId' => $requestId]);
    respond(false, 'Unable to save inquiry.', 500, $requestId);
}

$fields = validRequestFields();
$files = uploadedFiles();
if (count($files) > MAX_FILES) respond(false, 'You can attach up to 3 images.', 422);
$totalSize = array_sum(array_column($files, 'size'));
if ($totalSize > MAX_TOTAL_BYTES) respond(false, 'The total image size is too large.', 422);

$allowedMimes = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/heic' => 'heic', 'image/heif' => 'heif'];
$finfo = finfo_open(FILEINFO_MIME_TYPE);
if ($finfo === false) respond(false, 'Unable to save inquiry.', 500);
$year = date('Y');
$inquiryId = bin2hex(random_bytes(8));
$directory = $storageRoot . '/inquiries/' . $year . '/inquiry-' . $inquiryId;
if (!@mkdir($directory, 0700, true)) respond(false, 'Unable to save inquiry.', 500);
$uploaded = [];
try {
    foreach ($files as $index => $file) {
        if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] <= 0 || $file['size'] > MAX_FILE_BYTES || !is_uploaded_file($file['tmp_name'])) throw new RuntimeException('invalid upload');
        $mime = finfo_file($finfo, $file['tmp_name']);
        if (!isset($allowedMimes[$mime])) throw new RuntimeException('invalid type');
        $token = bin2hex(random_bytes(32));
        $filename = 'image-' . bin2hex(random_bytes(8)) . '.' . $allowedMimes[$mime];
        $destination = $directory . '/' . $filename;
        if (!move_uploaded_file($file['tmp_name'], $destination)) throw new RuntimeException('move failed');
        $uploaded[] = ['token' => $token, 'filename' => $filename, 'displayName' => basename($file['name']), 'size' => $file['size'], 'mime' => $mime, 'url' => publicViewBase() . rawurlencode($token)];
    }
    fclose($finfo);
    $metadata = ['files' => $uploaded];
    if (@file_put_contents($directory . '/metadata.json', json_encode($metadata, JSON_UNESCAPED_SLASHES), LOCK_EX) === false) throw new RuntimeException('metadata failed');
    $payload = $fields + ['uploadedFiles' => $uploaded, 'attachmentCount' => count($uploaded), 'uploadStatus' => 'Uploaded', 'inquiryId' => $inquiryId];
    if (!sendToAppsScript($appsScriptUrl, $payload)) throw new RuntimeException('receiver failed');
} catch (Throwable $error) {
    if (is_resource($finfo)) fclose($finfo);
    cleanup($directory);
    logEvent('request_failed', ['requestId' => $requestId, 'error' => $error->getMessage(), 'elapsedMs' => (int)round((microtime(true) - $startedAt) * 1000)]);
    respond(false, 'We could not save your inquiry. Please try again.', 502, $requestId);
}
logEvent('request_completed', ['requestId' => $requestId, 'attachmentCount' => count($uploaded), 'elapsedMs' => (int)round((microtime(true) - $startedAt) * 1000)]);
respond(true, '', 200, $requestId);
