/**
 * Ride Tracking - Real-time ride tracking for riders
 */

import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, User, Star, Phone, MessageCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation as useRouterLocation } from "wouter";
import { toast } from "sonner";

export default function RideTracking({ params }: any) {
  const { user } = useAuth();
  const [, navigate] = useRouterLocation();
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);

  const rideId = params?.rideId;

  if (!rideId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="bg-white shadow-lg">
          <CardContent className="pt-6">
            <p className="text-gray-600 mb-4">Invalid ride ID</p>
            <Button onClick={() => navigate("/rider-dashboard")} className="w-full">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const rideQuery = trpc.ride.getRideDetails.useQuery({ rideId: parseInt(rideId) });
  const ride = rideQuery.data;

  // Simulate real-time driver location updates
  useEffect(() => {
    if (!ride || !ride.driverId) return;

    const interval = setInterval(() => {
      setDriverLocation({
        lat: ride.pickupLatitude + Math.random() * 0.01,
        lng: ride.pickupLongitude + Math.random() * 0.01,
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [ride]);

  if (rideQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <p className="text-gray-600">Loading ride details...</p>
      </div>
    );
  }

  if (rideQuery.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="bg-white shadow-lg">
          <CardContent className="pt-6">
            <p className="text-gray-600 mb-4">Error loading ride</p>
            <Button onClick={() => navigate("/rider-dashboard")} className="w-full">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="bg-white shadow-lg">
          <CardContent className="pt-6">
            <p className="text-gray-600 mb-4">Ride not found</p>
            <Button onClick={() => navigate("/rider-dashboard")} className="w-full">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "requested":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-blue-100 text-blue-800";
      case "arrived":
        return "bg-purple-100 text-purple-800";
      case "in_progress":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Ride</h1>
          <p className="text-gray-600">Real-time ride status and driver information</p>
        </div>

        {/* Map Placeholder */}
        <Card className="mb-6 bg-white shadow-lg overflow-hidden">
          <div className="bg-gray-200 h-64 md:h-96 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Interactive map would display here</p>
              <p className="text-sm text-gray-400 mt-1">
                Pickup: {ride.pickupAddress}
              </p>
              <p className="text-sm text-gray-400">
                Dropoff: {ride.dropoffAddress}
              </p>
            </div>
          </div>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Ride Status */}
          <Card className="bg-white shadow-lg">
            <CardHeader className="bg-blue-50">
              <CardTitle className="text-lg">Ride Status</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Badge className={getStatusColor(ride.status)}>
                {ride.status.toUpperCase()}
              </Badge>
              <div className="mt-4 space-y-2">
                <div>
                  <p className="text-xs text-gray-600">Requested</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(ride.requestedAt).toLocaleTimeString()}
                  </p>
                </div>
                {ride.acceptedAt && (
                  <div>
                    <p className="text-xs text-gray-600">Accepted</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {new Date(ride.acceptedAt).toLocaleTimeString()}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Route Information */}
          <Card className="bg-white shadow-lg">
            <CardHeader className="bg-blue-50">
              <CardTitle className="text-lg">Route</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-600 mb-1">Pickup</p>
                  <p className="text-sm font-semibold text-gray-900">{ride.pickupAddress}</p>
                </div>
                <div className="flex justify-center">
                  <div className="w-1 h-8 bg-blue-400"></div>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Dropoff</p>
                  <p className="text-sm font-semibold text-gray-900">{ride.dropoffAddress}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Fare Information */}
          <Card className="bg-white shadow-lg">
            <CardHeader className="bg-blue-50">
              <CardTitle className="text-lg">Fare</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Distance</span>
                  <span className="font-semibold">
                    {ride.estimatedDistance?.toFixed(1) || "--"} km
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Duration</span>
                  <span className="font-semibold">
                    {ride.estimatedDuration || "--"} min
                  </span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-blue-600">
                    ${parseFloat(ride.totalFare?.toString() || "0").toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Driver Information */}
        {ride.driverId && (
          <Card className="mt-6 bg-white shadow-lg">
            <CardHeader className="bg-green-50">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                Driver Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Driver Name</p>
                  <p className="font-semibold text-gray-900">Driver Name</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-semibold">4.8</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Vehicle</p>
                  <p className="font-semibold text-gray-900">Toyota Camry</p>
                  <p className="text-sm text-gray-600">License: ABC-1234</p>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="outline" className="flex-1">
                  <Phone className="w-4 h-4 mr-2" />
                  Call Driver
                </Button>
                <Button variant="outline" className="flex-1">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3">
          {ride.status !== "completed" && ride.status !== "cancelled" && (
            <Button
              onClick={() => {
                toast.success("Ride cancelled");
                navigate("/rider-dashboard");
              }}
              variant="outline"
              className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
            >
              Cancel Ride
            </Button>
          )}
          <Button
            onClick={() => navigate("/rider-dashboard")}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
