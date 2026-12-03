import httpx
import pytest

from app.services.ai_service import AIServiceClient, AIServiceUnavailableError


@pytest.mark.parametrize(
    "service_call",
    [
        lambda: AIServiceClient.analyze_complaint("Slow internet"),
        lambda: AIServiceClient.escalate_complaint(
            complaint_text="Slow internet",
            previous_solution="Restart the router",
            customer_feedback=False,
        ),
    ],
)
def test_ai_service_unavailable_does_not_return_fabricated_data(
    monkeypatch, service_call
):
    class OfflineClient:
        def __init__(self, timeout):
            pass

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc_value, traceback):
            return False

        def post(self, url, json):
            request = httpx.Request("POST", url)
            raise httpx.ConnectError("Service unavailable", request=request)

    monkeypatch.setattr("app.services.ai_service.httpx.Client", OfflineClient)

    with pytest.raises(AIServiceUnavailableError):
        service_call()
