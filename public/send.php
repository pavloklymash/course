<?php
// Приймає заявку з форми й надсилає її ботом у Telegram.
// Токен і номер чату лежать на хостингу поза папкою сайту, у файлі telegram.txt поруч із public_html. У код їх не вписувати

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const TELEGRAM = '~^(?:@|https?://t\.me/)?([A-Za-z]\w{3,31})$~';
const INSTAGRAM = '~^(?:@|https?://(?:www\.)?instagram\.com/)?([\w.]{1,30})/?$~';

function setting(string $name): string
{
    $file = @file_get_contents(dirname(__DIR__, 2) . '/telegram.txt') ?: '';
    return preg_match("~^\h*$name\h*=\h*[\"']?([\w:-]+)~m", $file, $found) ? $found[1] : '';
}

function ask(string $method, array $data): ?array
{
    $request = curl_init('https://api.telegram.org/bot' . setting('BOT_TOKEN') . '/' . $method);
    curl_setopt_array($request, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($data),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
    ]);
    $answer = json_decode((string) curl_exec($request), true);
    return !empty($answer['ok']) ? $answer : null;
}

function reply(int $status): never
{
    http_response_code($status);
    exit(json_encode(['ok' => $status === 200]));
}

function hint(string $text): never
{
    header('Content-Type: text/plain; charset=utf-8');
    exit($text);
}

// Відкрили адресу в браузері — підказуємо, що лишилося налаштувати
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!setting('BOT_TOKEN')) hint('Крок 1: встав токен бота у файл telegram.txt після BOT_TOKEN=');
    if (setting('CHAT_ID')) hint('Усе налаштовано, заявки приймаються.');
    $updates = ask('getUpdates', []);
    if (!$updates) hint('Telegram не прийняв токен. Перевір BOT_TOKEN у файлі telegram.txt');
    $ids = array_unique(array_filter(array_map(fn($update) => $update['message']['chat']['id'] ?? null, $updates['result'])));
    if (!$ids) hint('Крок 2: напиши своєму боту будь-яке повідомлення й онови цю сторінку.');
    hint('Крок 3: встав цей номер у файл telegram.txt після CHAT_ID= : ' . implode(' або ', $ids));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(405);
// Лише з форми на цьому ж сайті
if (parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST) !== $_SERVER['HTTP_HOST']) reply(403);

$data = json_decode((string) file_get_contents('php://input', false, null, 0, 10000), true);
$line = function (string $key) use ($data): string {
    $value = is_array($data) ? ($data[$key] ?? '') : '';
    return is_string($value) ? mb_substr(trim((string) preg_replace('~\s+~u', ' ', $value)), 0, 100) : '';
};

$name = $line('name');
if (mb_strlen($name) < 2 || !preg_match(TELEGRAM, $line('telegram'), $telegram)) reply(400);
$instagram = preg_match(INSTAGRAM, $line('instagram'), $found) ? "https://instagram.com/$found[1]" : '—';

if (!setting('BOT_TOKEN') || !setting('CHAT_ID')) reply(500);

$sent = ask('sendMessage', [
    'chat_id' => setting('CHAT_ID'),
    'text' => implode("\n", [
        '🔥 Нова заявка на наставництво',
        '',
        'Тариф: ' . ($line('plan') ?: '—'),
        "Ім'я: $name",
        "Telegram: @$telegram[1]",
        "Instagram: $instagram",
    ]),
    'link_preview_options' => ['is_disabled' => true],
]);
reply($sent ? 200 : 502);
