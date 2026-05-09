#!/bin/bash

echo "=========================================="
echo "Budmate Database Setup"
echo "=========================================="
echo ""

export PGPASSWORD=1234

echo "Creating database..."
psql -U postgres -h localhost -p 5432 -f setup-database.sql

if [ $? -ne 0 ]; then
    echo ""
    echo "ERROR: Database setup failed!"
    echo "Please ensure PostgreSQL is running and credentials are correct."
    exit 1
fi

echo ""
echo "=========================================="
echo "Database setup completed successfully!"
echo "=========================================="
echo ""
echo "Database: budmate"
echo "Host: localhost"
echo "Port: 5432"
