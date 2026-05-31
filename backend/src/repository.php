<?php

declare(strict_types=1);

function parse_json_list(?string $value): array
{
    if ($value === null || $value === '') {
        return [];
    }
    $decoded = json_decode($value, true);
    return is_array($decoded) ? $decoded : [];
}

function bool_from_mixed(mixed $value): bool
{
    return (int) $value === 1;
}

function fetch_bootstrap_data(PDO $pdo): array
{
    $users = $pdo->query('SELECT * FROM users ORDER BY joined_at DESC, id ASC')->fetchAll();
    $categories = $pdo->query('SELECT * FROM categories ORDER BY category_name ASC')->fetchAll();
    $posts = $pdo->query('SELECT * FROM posts ORDER BY created_at DESC')->fetchAll();
    $comments = $pdo->query('SELECT * FROM comments ORDER BY created_at DESC')->fetchAll();
    $notifications = $pdo->query('SELECT * FROM notifications ORDER BY created_at DESC')->fetchAll();
    $messages = $pdo->query('SELECT * FROM messages ORDER BY created_at DESC')->fetchAll();
    $activityLogs = $pdo->query('SELECT * FROM activity_logs ORDER BY created_at DESC')->fetchAll();

    $settingsRows = $pdo->query('SELECT `key`, `value` FROM site_settings')->fetchAll();
    $settings = [
        'site_name' => 'TheDailyBangladesh',
        'site_tagline' => '',
        'contact_email' => '',
        'contact_phone' => '',
        'address' => '',
        'facebook' => '',
        'twitter' => '',
        'youtube' => '',
        'comments_require_approval' => false,
        'allow_public_comments' => true,
        'maintenance_mode' => false,
    ];

    foreach ($posts as &$post) {
        $post['tags'] = parse_json_list($post['tags'] ?? null);
        $post['is_breaking'] = bool_from_mixed($post['is_breaking'] ?? 0);
        $post['is_featured'] = bool_from_mixed($post['is_featured'] ?? 0);
        $post['views'] = (int) ($post['views'] ?? 0);
    }
    unset($post);

    foreach ($comments as &$comment) {
        $comment['approved'] = bool_from_mixed($comment['approved'] ?? 0);
    }
    unset($comment);

    foreach ($notifications as &$notification) {
        $notification['read'] = bool_from_mixed($notification['read'] ?? 0);
    }
    unset($notification);

    foreach ($messages as &$message) {
        $message['read'] = bool_from_mixed($message['read'] ?? 0);
    }
    unset($message);

    foreach ($settingsRows as $row) {
        $key = (string) $row['key'];
        $value = $row['value'];
        if (in_array($key, ['comments_require_approval', 'allow_public_comments', 'maintenance_mode'], true)) {
            $settings[$key] = bool_from_mixed($value);
            continue;
        }
        $settings[$key] = (string) $value;
    }

    return [
        'users' => $users,
        'categories' => $categories,
        'posts' => $posts,
        'comments' => $comments,
        'notifications' => $notifications,
        'messages' => $messages,
        'activityLogs' => $activityLogs,
        'settings' => $settings,
    ];
}

function sync_all_data(PDO $pdo, array $payload): void
{
    $users = is_array($payload['users'] ?? null) ? $payload['users'] : [];
    $categories = is_array($payload['categories'] ?? null) ? $payload['categories'] : [];
    $posts = is_array($payload['posts'] ?? null) ? $payload['posts'] : [];
    $comments = is_array($payload['comments'] ?? null) ? $payload['comments'] : [];
    $notifications = is_array($payload['notifications'] ?? null) ? $payload['notifications'] : [];
    $messages = is_array($payload['messages'] ?? null) ? $payload['messages'] : [];
    $activityLogs = is_array($payload['activityLogs'] ?? null) ? $payload['activityLogs'] : [];
    $settings = is_array($payload['settings'] ?? null) ? $payload['settings'] : [];

    $pdo->beginTransaction();
    try {
        // Use DELETE instead of TRUNCATE so rollback remains effective on any insert failure.
        $pdo->exec('DELETE FROM activity_logs');
        $pdo->exec('DELETE FROM notifications');
        $pdo->exec('DELETE FROM messages');
        $pdo->exec('DELETE FROM comments');
        $pdo->exec('DELETE FROM posts');
        $pdo->exec('DELETE FROM categories');
        $pdo->exec('DELETE FROM users');
        $pdo->exec('DELETE FROM site_settings');

        $insertUser = $pdo->prepare('
            INSERT INTO users
            (id, username, password, role, name, email, phone, image, blood_group, birthday, bio, status, joined_at)
            VALUES
            (:id, :username, :password, :role, :name, :email, :phone, :image, :blood_group, :birthday, :bio, :status, :joined_at)
        ');
        foreach ($users as $user) {
            $insertUser->execute([
                ':id' => $user['id'],
                ':username' => $user['username'],
                ':password' => $user['password'],
                ':role' => $user['role'],
                ':name' => $user['name'],
                ':email' => $user['email'],
                ':phone' => $user['phone'] ?? null,
                ':image' => $user['image'] ?? null,
                ':blood_group' => $user['blood_group'] ?? null,
                ':birthday' => $user['birthday'] ?? null,
                ':bio' => $user['bio'] ?? null,
                ':status' => $user['status'] ?? 'active',
                ':joined_at' => $user['joined_at'] ?? gmdate('Y-m-d\TH:i:s\Z'),
            ]);
        }

        $insertCategory = $pdo->prepare('
            INSERT INTO categories (id, category_name, description, color)
            VALUES (:id, :category_name, :description, :color)
        ');
        foreach ($categories as $category) {
            $insertCategory->execute([
                ':id' => $category['id'],
                ':category_name' => $category['category_name'],
                ':description' => $category['description'] ?? null,
                ':color' => $category['color'] ?? null,
            ]);
        }

        $insertPost = $pdo->prepare('
            INSERT INTO posts
            (id, title, content, image, author_id, editor_id, status, is_breaking, is_featured, category_id, tags, views, created_at, published_at, rejection_reason, editor_note)
            VALUES
            (:id, :title, :content, :image, :author_id, :editor_id, :status, :is_breaking, :is_featured, :category_id, :tags, :views, :created_at, :published_at, :rejection_reason, :editor_note)
        ');
        foreach ($posts as $post) {
            $insertPost->execute([
                ':id' => $post['id'],
                ':title' => $post['title'],
                ':content' => $post['content'],
                ':image' => $post['image'] ?? '',
                ':author_id' => $post['author_id'],
                ':editor_id' => $post['editor_id'] ?? null,
                ':status' => $post['status'],
                ':is_breaking' => !empty($post['is_breaking']) ? 1 : 0,
                ':is_featured' => !empty($post['is_featured']) ? 1 : 0,
                ':category_id' => $post['category_id'],
                ':tags' => json_encode($post['tags'] ?? [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                ':views' => (int) ($post['views'] ?? 0),
                ':created_at' => $post['created_at'],
                ':published_at' => $post['published_at'] ?? null,
                ':rejection_reason' => $post['rejection_reason'] ?? null,
                ':editor_note' => $post['editor_note'] ?? null,
            ]);
        }

        $insertComment = $pdo->prepare('
            INSERT INTO comments (id, post_id, author_name, content, created_at, approved)
            VALUES (:id, :post_id, :author_name, :content, :created_at, :approved)
        ');
        foreach ($comments as $comment) {
            $insertComment->execute([
                ':id' => $comment['id'],
                ':post_id' => $comment['post_id'],
                ':author_name' => $comment['author_name'],
                ':content' => $comment['content'],
                ':created_at' => $comment['created_at'],
                ':approved' => !empty($comment['approved']) ? 1 : 0,
            ]);
        }

        $insertNotification = $pdo->prepare('
            INSERT INTO notifications (id, user_id, type, title, message, link, `read`, created_at)
            VALUES (:id, :user_id, :type, :title, :message, :link, :read_flag, :created_at)
        ');
        foreach ($notifications as $notification) {
            $insertNotification->execute([
                ':id' => $notification['id'],
                ':user_id' => $notification['user_id'],
                ':type' => $notification['type'],
                ':title' => $notification['title'],
                ':message' => $notification['message'],
                ':link' => $notification['link'] ?? null,
                ':read_flag' => !empty($notification['read']) ? 1 : 0,
                ':created_at' => $notification['created_at'],
            ]);
        }

        $insertMessage = $pdo->prepare('
            INSERT INTO messages (id, from_user_id, to_user_id, subject, content, `read`, created_at)
            VALUES (:id, :from_user_id, :to_user_id, :subject, :content, :read_flag, :created_at)
        ');
        foreach ($messages as $message) {
            $insertMessage->execute([
                ':id' => $message['id'],
                ':from_user_id' => $message['from_user_id'],
                ':to_user_id' => $message['to_user_id'],
                ':subject' => $message['subject'],
                ':content' => $message['content'],
                ':read_flag' => !empty($message['read']) ? 1 : 0,
                ':created_at' => $message['created_at'],
            ]);
        }

        $insertActivity = $pdo->prepare('
            INSERT INTO activity_logs (id, user_id, action, details, created_at)
            VALUES (:id, :user_id, :action, :details, :created_at)
        ');
        foreach ($activityLogs as $log) {
            $insertActivity->execute([
                ':id' => $log['id'],
                ':user_id' => $log['user_id'],
                ':action' => $log['action'],
                ':details' => $log['details'],
                ':created_at' => $log['created_at'],
            ]);
        }

        $insertSetting = $pdo->prepare('INSERT INTO site_settings (`key`, `value`) VALUES (:key, :value)');
        foreach ($settings as $key => $value) {
            $isBoolKey = in_array($key, ['comments_require_approval', 'allow_public_comments', 'maintenance_mode'], true);
            $insertSetting->execute([
                ':key' => $key,
                ':value' => $isBoolKey ? (!empty($value) ? '1' : '0') : (string) $value,
            ]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}
