from django.urls import path
from .views import VerifyTokenView

from user import views

app_name = 'user'

urlpatterns= [
    path('create/', views.CreateUserView.as_view(), name ='create'),
    path('token/', views.CreateTokenView.as_view(), name='token'),
    path('manage/', views.ManageUserView.as_view(), name= 'manage'),
    path('', views.sign_in, name='sign_in'),
    path('sign-out/', views.sign_out, name='sign_out'),
    path('auth-receiver/', views.auth_receiver, name='auth_receiver'),
    path('verify-token/', VerifyTokenView.as_view(), name='token-receiver'),
]