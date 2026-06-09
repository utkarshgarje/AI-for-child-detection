import cv2
import numpy as np


# Load Haar cascade once
face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)


def extract_face_vector(image_bytes):
    # Convert bytes to numpy image
    np_arr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if img is None:
        return None

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5
    )

    if len(faces) == 0:
        return None

    # Take first detected face
    (x, y, w, h) = faces[0]
    face = gray[y:y+h, x:x+w]

    # Resize to fixed size
    face = cv2.resize(face, (100, 100))

    # Normalize
    face = face / 255.0

    # Flatten to vector
    vector = face.flatten()

    return vector


def compute_distance(vec1, vec2):
    return np.linalg.norm(vec1 - vec2)
