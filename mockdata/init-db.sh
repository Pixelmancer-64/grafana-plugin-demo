#!/bin/bash
set -e

echo "Creating tables..."

aws dynamodb create-table \
  --table-name Notifications \
  --attribute-definitions \
      AttributeName=notificationId,AttributeType=S \
      AttributeName=userId,AttributeType=S \
  --key-schema \
      AttributeName=notificationId,KeyType=HASH \
      AttributeName=userId,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8100 \
  --region us-east-1

aws dynamodb create-table \
  --table-name Users \
  --attribute-definitions AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8100 \
  --region us-east-1

echo "-------------------------------------------------------------------"

aws dynamodb list-tables \
    --endpoint-url http://localhost:8100 \
    --region us-east-1

echo "Tables created!"
