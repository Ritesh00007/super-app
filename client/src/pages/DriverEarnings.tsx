/**
 * Driver Earnings Dashboard
 */

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Calendar, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation as useRouterLocation } from "wouter";

export default function DriverEarnings() {
  const { user } = useAuth();
  const [, navigate] = useRouterLocation();

  const earningsQuery = trpc.driver.getEarnings.useQuery();
  const rideHistoryQuery = trpc.driver.getRideHistory.useQuery({ limit: 10 });

  const earnings = earningsQuery.data;
  const rides = rideHistoryQuery.data || [];

  const totalRideEarnings = rides.reduce((sum, ride) => {
    return sum + parseFloat(ride.totalFare?.toString() || "0");
  }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Earnings Dashboard</h1>
          <p className="text-gray-600">Track your income and payouts</p>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Earnings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${earnings?.totalEarnings.toFixed(2) || "0.00"}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Payout</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    ${earnings?.pendingEarnings.toFixed(2) || "0.00"}
                  </p>
                </div>
                <Calendar className="w-8 h-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Processed Payouts</p>
                  <p className="text-2xl font-bold text-green-600">
                    ${earnings?.processedEarnings.toFixed(2) || "0.00"}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">This Month</p>
                  <p className="text-2xl font-bold text-blue-600">
                    ${totalRideEarnings.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Earnings Breakdown */}
        <Card className="mb-8 bg-white shadow-lg">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600">
            <CardTitle className="text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Earnings Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <span className="font-semibold text-gray-900">Total Rides</span>
                <span className="text-2xl font-bold text-gray-900">{rides.length}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <span className="font-semibold text-gray-900">Average Per Ride</span>
                <span className="text-2xl font-bold text-gray-900">
                  ${(totalRideEarnings / (rides.length || 1)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border border-green-200">
                <span className="font-semibold text-gray-900">Total This Month</span>
                <span className="text-2xl font-bold text-green-600">
                  ${totalRideEarnings.toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Rides */}
        <Card className="mb-8 bg-white shadow-lg">
          <CardHeader className="bg-blue-50">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Recent Rides & Earnings
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {rideHistoryQuery.isLoading ? (
              <p className="text-gray-500">Loading ride history...</p>
            ) : rides.length > 0 ? (
              <div className="space-y-3">
                {rides.map((ride) => (
                  <div
                    key={ride.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{ride.pickupAddress}</p>
                      <p className="text-sm text-gray-600">to {ride.dropoffAddress}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(ride.completedAt || ride.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">
                        ${parseFloat(ride.totalFare?.toString() || "0").toFixed(2)}
                      </p>
                      <Badge className="bg-green-100 text-green-800 text-xs">
                        {ride.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No rides yet</p>
            )}
          </CardContent>
        </Card>

        {/* Payout Information */}
        <Card className="mb-8 bg-white shadow-lg">
          <CardHeader className="bg-purple-50">
            <CardTitle>Payout Information</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Bank Account</p>
                <p className="font-semibold text-gray-900">••••••••1234</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Payout Schedule</p>
                <p className="font-semibold text-gray-900">Weekly (Every Friday)</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Next Payout Date</p>
                <p className="font-semibold text-gray-900">
                  {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                </p>
              </div>
              <Button variant="outline" className="w-full mt-4">
                <Download className="w-4 h-4 mr-2" />
                Download Earnings Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Back Button */}
        <Button
          onClick={() => navigate("/driver-dashboard")}
          variant="outline"
          className="w-full"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
