from rest_framework import serializers
from core.models import Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = ["room_name", "room_number", "capacity", "available_seats"]
        extra_kwargs = {"room_number": {"read_only": True}}  # Prevent room number from being modified

    def update(self, instance, validated_data):
        """
        Custom update method to manage seat reservations.
        """
        seat_count = validated_data.get("seat_count", 0)

        if instance.available_seats < seat_count:
            raise serializers.ValidationError("Not enough available seats in this venue")

        # Reduce available seats
        instance.available_seats -= seat_count
        instance.save()

        return instance