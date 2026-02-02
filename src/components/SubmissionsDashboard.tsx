import React, { useState, useEffect } from 'react';
import { RefreshCw, Car, User, Mail, Phone, MapPin, Calendar, Hash } from 'lucide-react';
import { getAllSubmissions, VehicleSubmission } from '../services/supabase';

export function SubmissionsDashboard() {
  const [submissions, setSubmissions] = useState<VehicleSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllSubmissions();
      setSubmissions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch submissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('fr-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-indigo-50 to-purple-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Car className="w-8 h-8 text-indigo-600" />
              Hybrid Form Submissions
            </h1>
            <p className="text-gray-600 mt-1">
              {submissions.length} submission{submissions.length !== 1 ? 's' : ''} from users
            </p>
          </div>
          <button
            onClick={fetchSubmissions}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && submissions.length === 0 && (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading submissions...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && submissions.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl shadow-xl">
            <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No submissions yet</h2>
            <p className="text-gray-500">Submissions from the hybrid form will appear here.</p>
          </div>
        )}

        {/* Submissions Grid */}
        {submissions.length > 0 && (
          <div className="grid gap-6">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Car className="w-6 h-6 text-white" />
                      <h3 className="text-xl font-bold text-white">
                        {submission.brand} {submission.model} {submission.trim}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        submission.condition === 'Neuf'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {submission.condition}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-indigo-100 text-sm">Ref:</span>
                      <span className="text-white font-mono ml-2">{submission.request_ref}</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Customer Info */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-700 border-b pb-2">Customer</h4>
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4 text-indigo-500" />
                        <span>{submission.name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-4 h-4 text-indigo-500" />
                        <span className="truncate">{submission.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="w-4 h-4 text-indigo-500" />
                        <span>{submission.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4 text-indigo-500" />
                        <span>{submission.city}</span>
                      </div>
                    </div>

                    {/* Request Details */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-700 border-b pb-2">Request Details</h4>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Hash className="w-4 h-4 text-indigo-500" />
                        <span>{submission.dealerships} dealership{submission.dealerships !== 1 ? 's' : ''}</span>
                      </div>
                      <div className="text-gray-600">
                        <span className="text-sm font-medium">Contact:</span>
                        <span className="ml-2">{submission.contact_method}</span>
                      </div>
                      <div className="text-gray-600">
                        <span className="text-sm font-medium">Privacy:</span>
                        <span className="ml-2 text-sm">{submission.privacy_level}</span>
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-700 border-b pb-2">Timeline</h4>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4 text-indigo-500" />
                        <span>{formatDate(submission.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SubmissionsDashboard;
