const {
  SecretsManagerClient,
  GetSecretValueCommand,
} = require("@aws-sdk/client-secrets-manager");

async function loadSecrets() {
  if (process.env.NODE_ENV !== "production") return;

  const secretId = process.env.AWS_SECRET_ID?.trim();
  if (!secretId) throw new Error("AWS_SECRET_ID is required");

  const client = new SecretsManagerClient({
    region: process.env.AWS_REGION || "us-east-1",
  });

  try {
    const { SecretString } = await client.send(
      new GetSecretValueCommand({ SecretId: secretId }),
    );
    const secrets = JSON.parse(SecretString);

    if (!secrets || typeof secrets !== "object" || Array.isArray(secrets)) {
      throw new Error("Invalid secret format");
    }

    if (typeof secrets.DATABASE_PASSWORD !== "string" || !secrets.DATABASE_PASSWORD.trim()) {
      throw new Error("DATABASE_PASSWORD must be a non-empty string");
    }

    // DATABASE stays in the environment; ignore other services' secret fields.
    process.env.DATABASE_PASSWORD = secrets.DATABASE_PASSWORD;
  } catch (error) {
    throw new Error("Unable to load tour secrets", { cause: error });
  } finally {
    client.destroy();
  }
}

module.exports = { loadSecrets };
