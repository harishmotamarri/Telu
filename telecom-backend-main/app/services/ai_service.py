import logging
import os
from typing import Any

import httpx
from dotenv import load_dotenv

load_dotenv()

AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://localhost:8001/api/v1/analyze")
AI_ESCALATE_URL = os.getenv(
    "AI_ESCALATE_URL", "http://localhost:8001/api/v1/agents/escalate"
)

logger = logging.getLogger(__name__)


class AIServiceUnavailableError(RuntimeError):
    pass


class AIServiceInvalidResponseError(RuntimeError):
    pass


class AIServiceClient:
    """
    HTTP Client in telecom-backend for calling telecom-ai-service inference & multi-agent microservice.
    """

    @staticmethod
    def analyze_complaint(complaint_text: str) -> dict[str, Any]:
        """
        Sends complaint text to telecom-ai-service for classification, sentiment, RAG, priority, and agent solution.
        """
        try:
            with httpx.Client(timeout=35.0) as client:
                response = client.post(
                    AI_SERVICE_URL, json={"complaint": complaint_text}
                )
                response.raise_for_status()
        except (httpx.HTTPError, ValueError) as exc:
            logger.exception("Complaint analysis request failed")
            raise AIServiceUnavailableError(
                "Complaint analysis service is unavailable."
            ) from exc

        try:
            result = response.json()
        except ValueError as exc:
            logger.exception("Complaint analysis service returned invalid JSON")
            raise AIServiceInvalidResponseError(
                "Complaint analysis service returned an invalid response."
            ) from exc

        if not isinstance(result, dict):
            logger.error("Complaint analysis service returned a non-object response")
            raise AIServiceInvalidResponseError(
                "Complaint analysis service returned an invalid response."
            )
        return result

    @staticmethod
    def escalate_complaint(
        complaint_text: str,
        previous_solution: str,
        customer_feedback: bool,
        technical_information: dict[str, Any] | None = None,
        complexity: str = "LOW",
        category: str = "General",
    ) -> dict[str, Any]:
        """
        Calls the Escalation Agent when customer submits feedback.
        If customer_feedback is False, evaluates policy rules and triggers High Agent council.
        """
        try:
            with httpx.Client(timeout=35.0) as client:
                payload = {
                    "complaint": complaint_text,
                    "previous_solution": previous_solution,
                    "customer_feedback": customer_feedback,
                    "current_severity": complexity,
                    "complexity": complexity,
                    "category": category,
                    "technical_information": technical_information,
                }
                response = client.post(AI_ESCALATE_URL, json=payload)
                response.raise_for_status()
        except (httpx.HTTPError, ValueError) as exc:
            logger.exception("Complaint escalation request failed")
            raise AIServiceUnavailableError(
                "Complaint escalation service is unavailable."
            ) from exc

        try:
            result = response.json()
        except ValueError as exc:
            logger.exception("Complaint escalation service returned invalid JSON")
            raise AIServiceInvalidResponseError(
                "Complaint escalation service returned an invalid response."
            ) from exc

        if not isinstance(result, dict):
            logger.error("Complaint escalation service returned a non-object response")
            raise AIServiceInvalidResponseError(
                "Complaint escalation service returned an invalid response."
            )
        return result
