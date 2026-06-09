import re
import html


def sanitize_text(value: str) -> str:
    if not value:
        return value

    # Remove leading/trailing spaces
    value = value.strip()

    # Escape HTML to prevent script injection
    value = html.escape(value)

    return value


def validate_name(value: str) -> str:
    value = sanitize_text(value)

    if not re.fullmatch(r"[A-Za-z ]+", value):
        raise ValueError("Only alphabets and spaces allowed")

    return value


def validate_phone(value: str) -> str:
    value = sanitize_text(value)

    if not re.fullmatch(r"\d{10}", value):
        raise ValueError("Contact must be exactly 10 digits")

    return value


def validate_age(value: int) -> int:
    if value < 0 or value > 18:
        raise ValueError("Age must be between 0 and 18")

    return value
