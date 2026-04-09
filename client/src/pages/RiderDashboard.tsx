/**
 * Rider Dashboard - Main interface for riders
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, DollarSign, Star, Plus } from "lucide-react";
import { useLocation } from "@/hooks/useLocation";
import { trpc } from "@/lib/trpc";
import { useLocation as useRouterLocation } from "wouter";
import { useEffect, useState } from "react";

export default function RiderDashboard() {
  const { user } = useAuth();
  const [, navigate] = useRouterLocation();
  const { location } = useLocation();
  const [stats, setStats] = useState({ totalRides: 0, averageRating: 0 });

  const activeRideQuery = trpc.rider.getActiveRide.useQuery();
  const rideHistoryQuery = trpc.rider.getRideHistory.useQuery({ limit: 5 });

  useEffect(() => {
    if (rideHistoryQuery.data) {
      const totalRides = rideHistoryQuery.data.length;
      const avgRating =
        rideHistoryQuery.data.reduce((sum, ride) => sum + (ride.riderRating || 0), 0) /
        (totalRides || 1);
      setStats({ totalRides, averageRating: avgRating });
    }
  }, [rideHistoryQuery.data]);

  const activeRide = activeRideQuery.data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name || "Rider"}!
          </h1>
          <p className="text-gray-600">Ready for your next ride?</p>
        </div>

        {/* Active Ride Card */}
        {activeRide && (
          <Card className="mb-8 border-2 border-blue-500 bg-white shadow-lg">
            <CardHeader className="bg-blue-50">
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                Active Ride
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Pickup Location</p>
                  <p className="font-semibold text-gray-900">{activeRide.pickupAddress}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Dropoff Location</p>
                  <p className="font-semibold text-gray-900">{activeRide.dropoffAddress}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <Badge className="bg-blue-100 text-blue-800">
                  {activeRide.status.toUpperCase()}
                </Badge>
              </div>
              <div className="mt-4 flex gap-2">
              <Button
                onClick={() => navigate(`/ride-tracking/${activeRide.id}`)}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                Track Ride
              </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Request New Ride */}
        <Card className="mb-8 bg-white shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600">
            <CardTitle className="text-white flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Request a New Ride
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-2">Your Current Location</p>
                {location ? (
                  <p className="font-semibold text-gray-900">
                    {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                  </p>
                ) : (
                  <p className="text-gray-500">Detecting location...</p>
                )}
              </div>
              <Button
                onClick={() => navigate("/ride-request")}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8"
              >
                Request Ride
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Rides</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalRides}</p>
                </div>
                <MapPin className="w-10 h-10 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Average Rating</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stats.averageRating.toFixed(1)}
                  </p>
                </div>
                <Star className="w-10 h-10 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Account Status</p>
                  <p className="text-2xl font-bold text-green-600">Active</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Verified</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Rides */}
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              Recent Rides
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rideHistoryQuery.isLoading ? (
              <p className="text-gray-500">Loading recent rides...</p>
            ) : rideHistoryQuery.data && rideHistoryQuery.data.length > 0 ? (
              <div className="space-y-3">
                {rideHistoryQuery.data.map((ride) => (
                  <div
                    key={ride.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{ride.pickupAddress}</p>
                      <p className="text-sm text-gray-600">to {ride.dropoffAddress}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        ${parseFloat(ride.totalFare?.toString() || "0").toFixed(2)}
                      </p>
                      <Badge className="bg-gray-200 text-gray-800 text-xs">
                        {ride.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No recent rides</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
