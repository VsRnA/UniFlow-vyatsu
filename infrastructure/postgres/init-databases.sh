#!/bin/sh
set -eu

psql \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  --set ON_ERROR_STOP=1 \
  --set academic_user="$ACADEMIC_POSTGRES_USER" \
  --set academic_password="$ACADEMIC_POSTGRES_PASSWORD" \
  --set academic_db="$ACADEMIC_POSTGRES_DB" \
  --set university_user="$UNIVERSITY_POSTGRES_USER" \
  --set university_password="$UNIVERSITY_POSTGRES_PASSWORD" \
  --set university_db="$UNIVERSITY_POSTGRES_DB" \
  --set integration_user="$INTEGRATION_POSTGRES_USER" \
  --set integration_password="$INTEGRATION_POSTGRES_PASSWORD" \
  --set integration_db="$INTEGRATION_POSTGRES_DB" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'academic_user', :'academic_password') \gexec
SELECT format('CREATE DATABASE %I OWNER %I', :'academic_db', :'academic_user') \gexec

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'university_user', :'university_password') \gexec
SELECT format('CREATE DATABASE %I OWNER %I', :'university_db', :'university_user') \gexec

SELECT format('CREATE ROLE %I LOGIN PASSWORD %L', :'integration_user', :'integration_password') \gexec
SELECT format('CREATE DATABASE %I OWNER %I', :'integration_db', :'integration_user') \gexec

SQL
