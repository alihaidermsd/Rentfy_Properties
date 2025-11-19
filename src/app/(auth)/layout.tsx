export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="flex min-h-screen">
        {/* Left Side - Form */}
        <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
          <div className="mx-auto w-full max-w-sm lg:w-96">
            {children}
          </div>
        </div>

        {/* Right Side - Illustration/Info */}
        <div className="hidden lg:block flex-1 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-700">
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white px-12">
                <div className="text-6xl mb-6">🏠</div>
                <h2 className="text-3xl font-bold mb-4">
                  Find Your Perfect Property
                </h2>
                <p className="text-xl text-blue-100 mb-8">
                  Join thousands of users finding their dream homes and rental properties
                </p>
                <div className="grid grid-cols-2 gap-4 text-left">
                  <div className="flex items-center">
                    <span className="text-green-300 mr-2">✓</span>
                    <span>Rent & Buy Properties</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-300 mr-2">✓</span>
                    <span>Verified Listings</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-300 mr-2">✓</span>
                    <span>Secure Payments</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-green-300 mr-2">✓</span>
                    <span>24/7 Support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}