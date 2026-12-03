import uuid

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "Welcome to the Telecom Backend API!"


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_verify_session_requires_a_valid_bearer_token():
    response = client.post(
        "/api/auth/verify-session",
        json={"email": "customer@example.com"},
    )
    assert response.status_code == 401

    response = client.post(
        "/api/auth/verify-session",
        headers={"Authorization": "Bearer invalid-token"},
        json={"email": "customer@example.com"},
    )
    assert response.status_code == 401


def test_registration_does_not_require_email_verification():
    email = f"signup-{uuid.uuid4().hex}@example.com"
    response = client.post(
        "/api/auth/register",
        json={"email": email, "password": "Strong!Pass123"},
    )

    assert response.status_code == 200
    assert response.json()["user"]["emailVerified"] is True
    assert client.post(
        "/api/auth/verify-otp",
        json={"email": email, "otp": "123456"},
    ).status_code == 404
