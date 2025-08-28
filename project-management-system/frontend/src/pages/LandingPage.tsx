import { SignInButton, SignUpButton } from '@clerk/clerk-react'
import { ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline'

const features = [
  'Create and manage projects',
  'Assign tasks to team members',
  'Track project progress',
  'Real-time collaboration',
  'Email notifications',
  'Responsive design',
]

export default function LandingPage() {
  return (
    <div className="bg-white">
      {/* Hero section */}
      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Manage Projects with <span className="text-primary-600">Ease</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Streamline your project management workflow with our intuitive platform. 
              Collaborate with your team, track progress, and deliver projects on time.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <SignUpButton mode="modal">
                <button className="btn-primary flex items-center gap-2">
                  Get Started
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </SignUpButton>
              <SignInButton mode="modal">
                <button className="btn-secondary">
                  Sign In
                </button>
              </SignInButton>
            </div>
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-primary-600">Everything you need</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Powerful project management features
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-2 lg:gap-y-16">
              {features.map((feature) => (
                <div key={feature} className="relative pl-16">
                  <dt className="text-base font-semibold leading-7 text-gray-900">
                    <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600">
                      <CheckIcon className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                    {feature}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
