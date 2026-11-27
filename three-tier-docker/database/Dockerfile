FROM mariadb:10.5
ENV MYSQL_ROOT_PASSWORD=RootPassword123!
ENV MYSQL_DATABASE=app_db
ENV MYSQL_USER=appuser
ENV MYSQL_PASSWORD=Password123!
COPY init.sql /docker-entrypoint-initdb.d/
EXPOSE 3306
