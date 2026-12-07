FROM php:8.2-apache

# Extensions de PHP per treballar amb MySQL
RUN docker-php-ext-install pdo_mysql mysqli

# Activar mod_rewrite (URLs amigables, útil més endavant)
RUN a2enmod rewrite