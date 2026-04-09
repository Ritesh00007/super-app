/**
 * Ride Request - Form for riders to request a new ride
 */

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, DollarSign, Clock } from "lucide-react";
import { useLocation } from "@/hooks/useLocation";
import { trpc } from "@/lib/trpc";
import { calculateFare, formatPrice, estimateETA, formatDuration, formatDistance } from "@/lib/fareCalculation";
import { useLocation as useRouterLocation } from "wouter";
import { toast } from "sonner";

export default function RideRequest() {
  const { user } = useAuth();
  const [, navigate] = useRouterLocation();
  const { location } = useLocation();

  const [pickupAddress, setPickupAddress] = useState("");
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [estimatedDistance, setEstimatedDistance] = useState(0);
  const [estimatedDuration, setEstimatedDuration] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestRideMutation = trpc.rider.requestRide.useMutation();

  // Simulated fare calculation (in real app, would call backend with actual route)
  const fareBreakdown = calculateFare(estimatedDistance, estimatedDuration);

  const handleCalculateRoute = () => {
    if (!pickupAddress || !dropoffAddress) {
      toast.error("Please enter both pickup and dropoff addresses");
      return;
    }

    // Simulate route calculation
    const distance = Math.random() * 10 + 2; // 2-12 km
    const duration = Math.ceil((distance / 30) * 60); // Estimate based on speed

    setEstimatedDistance(distance);
    setEstimatedDuration(duration);
    toast.success("Route calculated");
  };

  const handleRequestRide = async () => {
    if (!location) {
      toast.error("Unable to get your location");
      return;
    }

    if (!pickupAddress || !dropoffAddress) {
      toast.error("Please enter both addresses");
      return;
    }

    setIsSubmitting(true);
    try {
      // In a real app, would get actual coordinates from geocoding
      const result = await requestRideMutation.mutateAsync({
        pickupLatitude: location.latitude,
        pickupLongitude: location.longitude,
        pickupAddress,
        dropoffLatitude: location.latitude + 0.05, // Simulated
        dropoffLongitude: location.longitude + 0.05,
        dropoffAddress,
        estimatedDistance,
        estimatedDuration,
      });

      toast.success("Ride requested! Matching with drivers...");
      navigate("/rider-dashboard");
    } catch (error) {
      toast.error("Failed to request ride");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Request a Ride</h1>
          <p className="text-gray-600">Enter your destination to find available drivers</p>
        </div>

        {/* Main Card */}
        <Card className="bg-white shadow-lg mb-6">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600">
            <CardTitle className="text-white">Ride Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              {/* Pickup Address */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="inline w-4 h-4 mr-2" />
                  Pickup Location
                </label>
                <Input
                  type="text"
                  placeholder="Enter pickup address"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="w-full"
                />
                {location && (
                  <p className="text-xs text-gray-500 mt-1">
                    Current: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                  </p>
                )}
              </div>

              {/* Dropoff Address */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Navigation className="inline w-4 h-4 mr-2" />
                  Dropoff Location
                </label>
                <Input
                  type="text"
                  placeholder="Enter destination address"
                  value={dropoffAddress}
                  onChange={(e) => setDropoffAddress(e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Calculate Route Button */}
              <Button
                onClick={handleCalculateRoute}
                variant="outline"
                className="w-full"
              >
                Calculate Route & Fare
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Fare Breakdown */}
        {estimatedDistance > 0 && (
          <Card className="bg-white shadow-lg mb-6">
            <CardHeader className="bg-blue-50">
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                Fare Estimate
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Distance</span>
                  <span className="font-semibold">{formatDistance(estimatedDistance)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Estimated Time</span>
                  <span className="font-semibold">{formatDuration(estimatedDuration)}</span>
                </div>
                <hr className="my-3" />
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Base Fare</span>
                  <span className="font-semibold">{formatPrice(fareBreakdown.baseFare)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Distance ({formatDistance(estimatedDistance)})</span>
                  <span className="font-semibold">{formatPrice(fareBreakdown.distanceFare)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Time ({formatDuration(estimatedDuration)})</span>
                  <span className="font-semibold">{formatPrice(fareBreakdown.timeFare)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (8%)</span>
                  <span className="font-semibold">{formatPrice(fareBreakdown.tax)}</span>
                </div>
                <hr className="my-3" />
                <div className="flex justify-between">
                  <span className="font-bold text-gray-900">Total Fare</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {formatPrice(fareBreakdown.totalFare)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={() => navigate("/rider-dashboard")}
            variant="outline"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleRequestRide}
            disabled={isSubmitting || estimatedDistance === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
          >
            {isSubmitting ? "Requesting..." : "Request Ride"}
          </Button>
        </div>
      </div>
    </div>
  );
}
