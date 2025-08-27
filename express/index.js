import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

// Load environment variables
dotenv.config();

const app = express();
const port = 3100;

app.use(cors());
app.use(express.json());

const env = {
  region: process.env.REGION,
  endpoint: process.env.ENDPOINT,
  credentials: {
    accessKeyId: process.env.ACCESS_KEY_ID,
    secretAccessKey: process.env.SECRET_ACCESS_KEY,
  },
}

console.log(env)

const client = new DynamoDBClient(env);

const docClient = DynamoDBDocumentClient.from(client);

app.get("/api/users", async (req, res) => {
  const { limit, lastKey } = req.query;

  console.log('request!')

  const limitNumber = limit ? parseInt(limit, 10) : 50;
  const params = {
    TableName: "Users",
    Limit: limitNumber,
    ExclusiveStartKey: lastKey ? { userId: lastKey } : undefined,
  };
  

  try {
    const data = await docClient.send(new ScanCommand(params));

    res.json({
      users: data.Items,
      lastKey: data.LastEvaluatedKey ? data.LastEvaluatedKey.userId : null,
    });
  } catch (err) {
    res.status(500).json({ error: err });
  }
});

app.put("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  const { fullName, email, role, department, channels } = req.body;

  const updateExpressions = [];
  const expressionAttributeNames = {};
  const expressionAttributeValues = {};

  if (fullName !== undefined) {
    updateExpressions.push("#fullName = :fullName");
    expressionAttributeNames["#fullName"] = "fullName";
    expressionAttributeValues[":fullName"] = fullName;
  }

  if (email !== undefined) {
    updateExpressions.push("#email = :email");
    expressionAttributeNames["#email"] = "email";
    expressionAttributeValues[":email"] = email;
  }

  if (role !== undefined) {
    updateExpressions.push("#role = :role");
    expressionAttributeNames["#role"] = "role";
    expressionAttributeValues[":role"] = role;
  }

  if (department !== undefined) {
    updateExpressions.push("#department = :department");
    expressionAttributeNames["#department"] = "department";
    expressionAttributeValues[":department"] = department;
  }

  if (channels !== undefined) {
    updateExpressions.push("#channels = :channels");
    expressionAttributeNames["#channels"] = "channels";
    expressionAttributeValues[":channels"] = channels;
  }

  if (updateExpressions.length === 0) {
    return res.status(400).json({ error: "No valid fields provided" });
  }

  try {
    const result = await docClient.send(
      new UpdateCommand({
        TableName: "Users",
        Key: { userId: id },
        UpdateExpression: "SET " + updateExpressions.join(", "),
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: "ALL_NEW",
      })
    );

    res.json(result.Attributes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fallback route
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`API server running on http://0.0.0.0:${port}`);
});
