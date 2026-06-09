monitoring_state = {
    "is_active": False
}


def start_monitoring():
    monitoring_state["is_active"] = True


def stop_monitoring():
    monitoring_state["is_active"] = False


def is_monitoring():
    return monitoring_state["is_active"]
