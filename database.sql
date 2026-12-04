CREATE DATABASE IF NOT EXISTS mini_ecommerce;
USE mini_ecommerce;

CREATE TABLE users (
                       id INT PRIMARY KEY AUTO_INCREMENT,
                       name VARCHAR(100) NOT NULL,
                       email VARCHAR(150) NOT NULL UNIQUE,
                       password VARCHAR(255) NOT NULL,
                       role VARCHAR(20) NOT NULL DEFAULT 'user',
                       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
                            id INT PRIMARY KEY AUTO_INCREMENT,
                            name VARCHAR(100) NOT NULL,
                            description TEXT,
                            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
                          id INT PRIMARY KEY AUTO_INCREMENT,
                          name VARCHAR(150) NOT NULL,
                          description TEXT,
                          price DECIMAL(10, 2) NOT NULL,
                          stock INT NOT NULL DEFAULT 0,
                          image VARCHAR(255),
                          category_id INT NOT NULL,
                          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                          FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Sample Categories (customize with your own Digital Store categories)
INSERT INTO categories (name, description) VALUES
                                               ('Software Licenses', 'Activation keys for Windows, Office, and desktop tools'),
                                               ('Subscription Plans', 'Monthly and yearly digital plans'),
                                               ('API Credits', 'Prepaid developer API credits');

-- Sample Products (customize with your own products)
INSERT INTO products (name, description, price, stock, image, category_id) VALUES
                                                                               ('Windows 11 Pro Key', 'Retail license key for 1 PC', 19.99, 50, 'win11.png', 1),
                                                                               ('Canva Pro 1 Year', 'Annual Canva Pro subscription', 12.00, 30, 'canva.png', 2),
                                                                               ('OpenAI API $50 Credit', 'Prepaid developer credit voucher', 52.00, 15, 'openai.png', 3);

INSERT INTO users (name, email, password, role) VALUES
                                                    ('mengkim', 'mengkim@gmail.com', '$2b$10$TzFlhOWkbzGE.za.6ps/9.ox1mdBz7Gm4uRqkHgjEwzABG/.dYTB2', 'admin'),
                                                    ('monineat', 'monineat@gmail.com', '$2b$10$TzFlhOWkbzGE.za.6ps/9.ox1mdBz7Gm4uRqkHgjEwzABG/.dYTB2', 'user');