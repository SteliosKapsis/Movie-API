import qrcode
from io import BytesIO
import base64

def generate_qr_code(link):
    """
    Generate a QR code for the provided link and return it as a base64 string.
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(link)
    qr.make(fit=True)

    # Create an image and save it to a BytesIO buffer
    img = qr.make_image(fill="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)

    # Convert the image to a base64 string
    img_base64 = base64.b64encode(buffer.getvalue()).decode()
    return img_base64