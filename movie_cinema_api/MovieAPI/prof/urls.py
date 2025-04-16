from django.urls import path
from .views import UserBookingsView, TicketQRCodeView, SendTicketEmailView

app_name = 'profile'

urlpatterns= [
    path('tickets/', UserBookingsView.as_view(), name ='tickets'),
    path("generate-qr/<str:booking_number>/", TicketQRCodeView.as_view(), name="generate_qr"),
    path("send-ticket-email/", SendTicketEmailView.as_view(), name="send_ticket_email"),
]