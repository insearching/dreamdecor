<?php
declare(strict_types=1);

$storageRoot = getenv('DREAMDECOR_PRIVATE_STORAGE') ?: dirname(__DIR__) . '/private-storage';
header('X-Content-Type-Options: nosniff');
header('Cache-Control: private, no-store');

function notFound()
{
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'File not found.';
    exit;
}

$token = (string)($_GET['token'] ?? '');
if (!preg_match('/\A[a-f0-9]{64}\z/', $token)) notFound();
$metadataFiles = glob($storageRoot . '/inquiries/*/inquiry-*/metadata.json') ?: [];
foreach ($metadataFiles as $metadataPath) {
    $metadata = json_decode((string)@file_get_contents($metadataPath), true);
    foreach (($metadata['files'] ?? []) as $file) {
        if (!is_array($file) || !hash_equals((string)($file['token'] ?? ''), $token)) continue;
        $inquiryDirectory = realpath(dirname($metadataPath));
        $path = realpath($inquiryDirectory . '/' . basename((string)($file['filename'] ?? '')));
        if ($inquiryDirectory === false || $path === false || !str_starts_with($path, $inquiryDirectory . DIRECTORY_SEPARATOR) || !is_file($path)) notFound();
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($path) ?: 'application/octet-stream';
        if (!str_starts_with($mime, 'image/')) notFound();
        $downloadName = preg_replace('/[^A-Za-z0-9._-]/', '_', basename((string)($file['displayName'] ?? 'image')));
        header('Content-Type: ' . $mime);
        header('Content-Length: ' . (string)filesize($path));
        header('Content-Disposition: inline; filename="' . ($downloadName ?: 'image') . '"');
        readfile($path);
        exit;
    }
}
notFound();
