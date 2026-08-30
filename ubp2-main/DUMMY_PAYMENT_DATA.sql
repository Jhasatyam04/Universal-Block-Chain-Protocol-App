-- Dummy Payment Data for Testing
-- Run this SQL in your Supabase SQL Editor
-- This creates test transactions totaling approximately $10,400 USD (assuming SOL ~$200)

-- Insert dummy confirmed payments
INSERT INTO ubp_payments (sender, recipient, amount, asset, status, transaction_signature, confirmed_at, ubp_string, created_at) VALUES
-- Large transactions
('5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 'EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', 15.5, 'SOL', 'confirmed', '5KtPn1LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj1NMxPyZjEGvN1kYkM8Wn3xvCbHfAL1pWS5jR', NOW() - INTERVAL '7 days', 'ubp:twitter/@alice', NOW() - INTERVAL '7 days'),
('EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 12.0, 'SOL', 'confirmed', '4JtPn2LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj2NMxPyZjEGvN2kYkM8Wn4xvCbHfAL2pWS6jS', NOW() - INTERVAL '6 days', 'ubp:twitter/@bob', NOW() - INTERVAL '6 days'),
('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', '5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 8.25, 'SOL', 'confirmed', '3KtPn3LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj3NMxPyZjEGvN3kYkM8Wn5xvCbHfAL3pWS7jT', NOW() - INTERVAL '5 days', 'ubp:twitter/@charlie', NOW() - INTERVAL '5 days'),

-- Medium transactions
('5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 5.0, 'SOL', 'confirmed', '2JtPn4LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj4NMxPyZjEGvN4kYkM8Wn6xvCbHfAL4pWS8jU', NOW() - INTERVAL '4 days', 'ubp:twitter/@david', NOW() - INTERVAL '4 days'),
('EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', '5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 3.75, 'SOL', 'confirmed', '1KtPn5LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj5NMxPyZjEGvN5kYkM8Wn7xvCbHfAL5pWS9jV', NOW() - INTERVAL '3 days', 'ubp:twitter/@emma', NOW() - INTERVAL '3 days'),
('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 'EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', 2.5, 'SOL', 'confirmed', '6JtPn6LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj6NMxPyZjEGvN6kYkM8Wn8xvCbHfAL6pWS0jW', NOW() - INTERVAL '2 days', 'ubp:twitter/@frank', NOW() - INTERVAL '2 days'),

-- Small transactions
('5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 'EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', 1.25, 'SOL', 'confirmed', '7KtPn7LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj7NMxPyZjEGvN7kYkM8Wn9xvCbHfAL7pWS1jX', NOW() - INTERVAL '1 day', 'ubp:twitter/@grace', NOW() - INTERVAL '1 day'),
('EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 0.75, 'SOL', 'confirmed', '8JtPn8LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj8NMxPyZjEGvN8kYkM8Wn0xvCbHfAL8pWS2jY', NOW() - INTERVAL '18 hours', 'ubp:twitter/@henry', NOW() - INTERVAL '18 hours'),
('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', '5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 0.5, 'SOL', 'confirmed', '9KtPn9LGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqj9NMxPyZjEGvN9kYkM8Wn1xvCbHfAL9pWS3jZ', NOW() - INTERVAL '12 hours', 'ubp:twitter/@ivy', NOW() - INTERVAL '12 hours'),

-- Recent transactions (last 24 hours)
('5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 2.0, 'SOL', 'confirmed', 'AKtPnALGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqjANMxPyZjEGvNAkYkM8Wn2xvCbHfALApWS4jA', NOW() - INTERVAL '8 hours', 'ubp:twitter/@jack', NOW() - INTERVAL '8 hours'),
('EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', '5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 1.5, 'SOL', 'confirmed', 'BKtPnBLGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqjBNMxPyZjEGvNBkYkM8Wn3xvCbHfALBpWS5jB', NOW() - INTERVAL '4 hours', 'ubp:twitter/@kate', NOW() - INTERVAL '4 hours'),
('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 'EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', 1.0, 'SOL', 'confirmed', 'CKtPnCLGuxhFYwPQE8ULYK7FcELVBd8b8Y6YJNGVjxKxoSKYPWqjCNMxPyZjEGvNCkYkM8Wn4xvCbHfALCpWS6jC', NOW() - INTERVAL '2 hours', 'ubp:twitter/@leo', NOW() - INTERVAL '2 hours'),

-- One pending transaction
('5GqftLKV7U9a5g6zekXwTHqPRtzi7Hs1xkBt89Xng5b', 'EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', 0.25, 'SOL', 'pending', NULL, NULL, 'ubp:twitter/@mike', NOW() - INTERVAL '30 minutes'),

-- One failed transaction
('EWhm1FXnviFDxjQbQoJXuWvwJTirjFbVasYHkUqxoHgC', '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', 0.5, 'SOL', 'failed', NULL, NULL, 'ubp:twitter/@nancy', NOW() - INTERVAL '1 hour');

-- Verify the data
-- SELECT COUNT(*) as total_transactions, SUM(amount) as total_sol, SUM(CASE WHEN status = 'confirmed' THEN amount ELSE 0 END) as confirmed_sol FROM ubp_payments;

-- Summary:
-- Total Transactions: 15
-- Confirmed: 13 (54.0 SOL total)
-- Pending: 1 (0.25 SOL)
-- Failed: 1 (0.5 SOL)
-- 
-- At ~$200/SOL: 54.0 SOL = $10,800 USD
-- At ~$193/SOL: 54.0 SOL = $10,422 USD (close to $10.4k)
