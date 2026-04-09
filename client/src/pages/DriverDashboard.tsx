/**
 * Driver Dashboard - Main interface for drivers
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { MapPin, DollarSign, TrendingUp, AlertCircle, Navigation } from "lucide-react";
import { useLocation } from "@/hooks/useLocation";
import { trpc } from "@/lib/trpc";
import { useLocation as useRouterLocation } from "wouter";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function DriverDashboard() {
  const { user } = useAuth();
  const [, navigate] = useRouterLocation();
  const { location } = useLocation();
  const [isOnline, setIsOnline] = useState(false);

  const driverProfileQuery = trpc.driver.getProfile.useQuery();
  const earningsQuery = trpc.driver.getEarnings.useQuery();
  const toggleAvailabilityMutation = trpc.driver.toggleAvailability.useMutation();
  const updateLocationMutation = trpc.driver.updateLocation.useMutation();

  const driverProfile = driverProfileQuery.data;
  const earnings = earningsQuery.data;

  // Update location periodically
  useEffect(() => {
    if (!location || !isOnline) return;

    const interval = setInterval(() => {
      updateLocationMutation.mutate({
        latitude: location.latitude,
        longitude: location.longitude,
      });
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [location, isOnline]);

  const handleToggleOnline = async () => {
    try {
      await toggleAvailabilityMutation.mutateAsync({ isActive: !isOnline });
      setIsOnline(!isOnline);
      toast.success(isOnline ? "You are now offline" : "You are now online");
    } catch (error) {
      toast.error("Failed to update availability");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Welcome, {user?.name || "Driver"}!
            </h1>
            <p className="text-gray-600">Manage your rides and earnings</p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg shadow">
            <span className="text-sm font-semibold text-gray-700">
              {isOnline ? "Online" : "Offline"}
            </span>
            <Switch checked={isOnline} onCheckedChange={handleToggleOnline} />
          </div>
        </div>

        {/* Status Alert */}
        {!driverProfile?.isVerified && (
          <Card className="mb-8 border-2 border-yellow-500 bg-yellow-50">
            <CardContent className="pt-6 flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-yellow-900 mb-1">Verification Pending</h3>
                <p className="text-sm text-yellow-800 mb-3">
                  Your driver profile is pending verification. Complete your profile to start accepting rides.
                </p>
                <Button
                  onClick={() => navigate("/driver-profile")}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  Complete Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Location Status */}
        {isOnline && (
          <Card className="mb-8 bg-white shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Current Location</p>
                    {location ? (
                      <p className="font-semibold text-gray-900">
                        {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                      </p>
                    ) : (
                      <p className="text-gray-500">Detecting location...</p>
                    )}
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800">Live</Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Earnings Overview */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Earnings</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ${earnings?.totalEarnings.toFixed(2) || "0.00"}
                  </p>
                </div>
                <DollarSign className="w-10 h-10 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Payout</p>
                  <p className="text-3xl font-bold text-gray-900">
                    ${earnings?.pendingEarnings.toFixed(2) || "0.00"}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Rides</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {driverProfile?.totalRides || 0}
                  </p>
                </div>
                <Navigation className="w-10 h-10 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Driver Stats */}
        <Card className="mb-8 bg-white shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600">
            <CardTitle className="text-white">Driver Statistics</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-2">Average Rating</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-gray-900">
                    {driverProfile?.averageRating.toFixed(1) || "0.0"}
                  </span>
                  <span className="text-gray-600">/ 5.0</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Verification Status</p>
                <Badge className={driverProfile?.isVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                  {driverProfile?.isVerified ? "Verified" : "Pending"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vehicle Information */}
        {driverProfile && (
          <Card className="mb-8 bg-white shadow-lg">
            <CardHeader className="bg-blue-50">
              <CardTitle>Vehicle Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Vehicle</p>
                  <p className="font-semibold text-gray-900">
                    {driverProfile.vehicleYear} {driverProfile.vehicleMake} {driverProfile.vehicleModel}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">License Plate</p>
                  <p className="font-semibold text-gray-900">{driverProfile.licensePlate}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Vehicle Type</p>
                  <Badge className="bg-blue-100 text-blue-800">{driverProfile.vehicleType}</Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">License Status</p>
                  <Badge className="bg-green-100 text-green-800">Valid</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <Button
            onClick={() => navigate("/driver-rides")}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-6"
          >
            View Available Rides
          </Button>
          <Button
            onClick={() => navigate("/driver-earnings")}
            variant="outline"
            className="font-semibold py-6"
          >
            View Earnings Details
          </Button>
          <Button
            onClick={() => navigate("/driver-profile")}
            variant="outline"
            className="font-semibold py-6"
          >
            Edit Profile
          </Button>
        </div>
      </div>
    </div>
  );
}
