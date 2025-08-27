import os
from dotenv import load_dotenv
import boto3
import random
import uuid
from datetime import datetime, timedelta
from faker import Faker

load_dotenv()

fake = Faker("pt_BR")

dynamodb = boto3.resource(
    "dynamodb",
    endpoint_url=os.getenv("ENDPOINT", "http://localhost:8100"),
    aws_access_key_id=os.getenv("ACCESS_KEY_ID", "default"),
    aws_secret_access_key=os.getenv("SECRET_ACCESS_KEY", "default"),
    region_name=os.getenv("REGION", "us-east-1"),
)

users_table = dynamodb.Table("Users")
notifications_table = dynamodb.Table("Notifications")

CHANNELS = ["email", "sms", "push", "whatsapp", "webhook"]
TYPES = ["SECURITY", "SYSTEM", "BILLING", "REMINDER", "NEWS", "SOCIAL", "MAINTENANCE"]
PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
ROLES = ["Admin", "User", "Manager", "Analyst"]

def generate_users(n):
    users = []
    for i in range(n):
        user_id = f"USR-{i+1:05d}"

        user = {
            "userId": user_id,
            "fullName": fake.name(),
            "email": fake.email(),
            "phoneNumber": fake.phone_number(),
            "role": random.choice(ROLES),
            "timezone": "America/Sao_Paulo",
            "language": "pt-BR",
            "channels": random.choices(CHANNELS),
            "status": {
                "lastLogin": fake.date_time_this_year().isoformat(),
                "createdAt": fake.date_time_between(start_date="-2y", end_date="-1y").isoformat(),
                "updatedAt": fake.date_time_this_year().isoformat(),
            },
            "metrics": {
                "notificationsSent": random.randint(50, 500),
                "notificationsRead": random.randint(30, 400),
                "lastNotification": fake.date_time_this_month().isoformat(),
                "averageResponseTimeSeconds": random.randint(10, 300),
            },
        }
        users.append(user)

        if len(users) == 25:
            with users_table.batch_writer() as batch:
                for u in users:
                    batch.put_item(Item=u)
            users = []

def generate_notifications(n, user_count):
    notifs = []
    for i in range(n):
        notif_id = str(uuid.uuid4())
        user_id = f"USR-{random.randint(1, user_count):05d}"

        created_at = datetime.utcnow() - timedelta(days=random.randint(0, 30))
        delivered_at = created_at + timedelta(seconds=random.randint(5, 120))
        read_at = delivered_at + timedelta(seconds=random.randint(10, 600))

        notif = {
            "notificationId": notif_id,
            "userId": user_id,
            "title": random.choice([
                "Atualização de Segurança",
                "Pagamento Pendente",
                "Aviso de Sistema",
                "Lembrete de Reunião",
                "Nova Comunicação"
            ]),
            "message": fake.sentence(nb_words=12),
            "type": random.choice(TYPES),
            "channel": random.choice(CHANNELS),
            "delivery": {
                "status": random.choice(["DELIVERED", "FAILED", "READ"]),
                "attempts": random.randint(1, 3),
                "deliveredAt": delivered_at.isoformat(),
                "readAt": read_at.isoformat(),
            },
            "priority": random.choice(PRIORITIES),
            "expiresAt": (created_at + timedelta(days=7)).isoformat(),
            "meta": {
                "createdBy": random.choice(["system", "admin", "scheduler"]),
                "createdAt": created_at.isoformat(),
                "tags": [random.choice(["financeiro", "seguranca", "sistema", "comunicado"])],
            },
        }
        notifs.append(notif)

        if len(notifs) == 25:
            with notifications_table.batch_writer() as batch:
                for n_ in notifs:
                    batch.put_item(Item=n_)
            notifs = []

if __name__ == "__main__":
    generate_users(100)
    generate_notifications(50, 100)
