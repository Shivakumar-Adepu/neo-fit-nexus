# Flex AI Fit

Build "Flex" – Premium AI Fitness & Doorstep Trainer Mobile Web App

Create a complete, production-quality, mobile-first fitness application called Flex.

This is not a simple fitness app. It should feel like a premium startup product similar in quality to Apple Fitness+, Nike Training Club, Uber, and Headspace, while using a futuristic cyberpunk aesthetic.

The entire application should have outstanding UI, smooth UX, premium animations, glassmorphism, soft gradients, 3D cards, floating elements, and modern micro-interactions.

Overall Design Style

Create a luxury premium fitness experience.

Design language:

Cyberpunk + Neo Glassmorphism

Modern 3D Interface

Premium startup quality

Dark theme only

Primary Colors

Matte Black (#070707)

Deep Red (#D90429)

Crimson (#FF1E3C)

Soft White

Metallic Gray

Accent

Red Glow

Glass Blur

Soft Shadows

Neon Borders

Typography

Heading

Anton

Body

Manrope

Everything should feel like an expensive mobile application.

UI Style

Use

Rounded 2xl and 3xl corners

Glass cards

Floating buttons

Premium gradients

Blur backgrounds

Animated glowing borders

Frosted glass

Soft red neon lighting

Realistic shadows

Depth between layers

Cards should look elevated with subtle 3D depth.

Buttons should have animated hover, press, and ripple effects.

Icons should use Lucide React.

Animations

Use Framer Motion everywhere.

Include

Page transitions

Card lift on hover

Floating avatar animation

Fade transitions

Slide transitions

Smooth loading skeletons

Spring animations

Button bounce

Glow pulse

Trainer matching radar animation

Smooth bottom navigation animation

Exercise image crossfade

Progress animations

Everything must feel alive.

Mobile First

Design only for smartphones first.

Maximum width

28rem

Center the application.

Looks perfect on

Android

iPhone

Tablet

Desktop should simply center the phone layout.

Application Flow

Splash Screen

↓

Onboarding

↓

Home

↓

Doorstep OR Online

↓

Booking

↓

Payment

↓

Confirmation

↓

Bookings

↓

Profile

Splash Screen

Display

Large Flex logo

Animated glowing red circle

Fitness silhouette

Tagline

"Are you ready to flex your way to health and fitness?"

Loading animation

After 2 seconds

Navigate to onboarding.

Onboarding

Collect

Name

Gender

Store in localStorage.

If female

Enable Female Trainer option later.

Use large modern input cards.

Continue button should glow.

Home Screen

Beautiful hero section.

Large motivational heading.

Background should contain subtle animated fitness shapes.

Show two premium cards.

Card 1

Doorstep Training

Illustration of trainer helping customer.

Description

Book certified trainers to your home.

CTA

Book Now

Card 2

Online AI Training

Illustration of futuristic AI trainer.

Description

Unlimited AI guided workouts.

CTA

Start Training

Cards should have floating 3D effect.

Doorstep Booking

Build a beautiful 8-step booking wizard.

Step indicator should animate.

Every step should appear as a premium card.

Steps

Booking Mode

Workout Type

Duration

Participants

Trainer Selection

Schedule

Address

Review & Payment

Navigation buttons should always stay at bottom.

Booking Mode

Two beautiful options

Right Now

Schedule It

Each option should have animated icons.

Selected option glows.

Workout Types

Display as beautiful animated cards.

Include

Yoga

Body Strength

Dance Fitness

EMOM

Gym Workout

Each card has

3D illustration

Gradient

Glow

Hover animation

Selection animation

Duration

25 Minutes

₹350

50 Minutes

₹600

Display as pricing cards.

Participants

Stepper control

Minus

Number

Plus

Show price updating live.

Trainer Selection

Display trainer cards.

Include

Photo

Experience

Rating

Workout Speciality

Bio

Distance

ETA

Button

Choose Trainer

Female Trainer should appear only for female users.

Schedule

Beautiful calendar.

Animated time slots.

Morning

Afternoon

Evening

Night

Unavailable slots should appear disabled.

Address

Beautiful form.

Flat

Area

City

Landmark

Use Current Location button.

Display mini location preview card.

Review

Show complete booking summary.

Trainer

Workout

Price

Address

Participants

Date

Time

Animated price breakdown.

CTA

Pay Securely

Payment Success

Success animation.

Green check.

Confetti.

Booking completed.

Button

Track Trainer

Trainer Matching

Uber-inspired experience.

Animated radar.

Moving pulse circles.

Searching...

Nearby trainer found.

Trainer card slides in.

Display

Photo

Distance

ETA

Rating

Accept animation.

Online Training

Large premium hero.

Display

4 AI Trainers.

Blaze

Nova

Titan

Aria

Each avatar appears as a premium futuristic portrait.

Cards should rotate slightly while hovering.

Avatar Details

Each avatar has

Name

Personality

Workout speciality

Energy level

Voice type

Start Session button.

Session Flow

Avatar

↓

Workout

↓

Duration

↓

Preview

↓

Live Session

Preview

Display

Large avatar image.

Workout information.

Motivational quote.

Voice introduction.

Animated Start Workout button.

Live Session Player

This should be extremely premium.

Full screen.

Large avatar.

Exercise occupies most of the screen.

No UI blocking the avatar.

Bottom floating controls.

Next

Pause

Previous

Voice Toggle

Exercise timer

Progress bar

Calories estimate

Heart animation

Transitions

Standing pose

↓

Crossfade

↓

Exercise pose

Every exercise should have smooth image transitions.

Bookings Screen

Beautiful timeline.

Booking cards.

Trainer photo.

Workout.

Date.

Status chip.

Price.

Buttons

View Details

Book Again

Profile Screen

Large profile card.

Avatar.

Name.

Gender.

Subscription status.

Trial days remaining.

Reset Application button.

Logout placeholder.

Bottom Navigation

Premium floating navigation.

Rounded pill.

Glassmorphism.

Animated active indicator.

Tabs

Home

Bookings

Profile

Components

Create reusable components.

Button

Card

Input

Glass Panel

Avatar Card

Workout Card

Trainer Card

Bottom Navigation

Timeline Card

Progress Bar

Modal

Loading Skeleton

Toast

Confirmation Dialog

UX Requirements

No page should feel empty.

Always use

Empty states

Illustrations

Skeleton loading

Smooth transitions

Helpful messages

Friendly language

Everything should be one-thumb usable.

No clutter.

Large touch targets.

Minimum 48px touch area.

Accessibility

Readable typography.

Good contrast.

Large buttons.

Proper spacing.

Responsive layouts.

Keyboard accessibility.

Screen reader friendly.

Technical Stack

React

React Router

Tailwind CSS

shadcn/ui

Framer Motion

Lucide React

React Hook Form

Sonner

LocalStorage

Stripe Integration

FastAPI backend

MongoDB

Browser Geolocation

Web Speech API

Final Goal

Generate a complete, premium-quality mobile application that feels like a real startup product ready for the App Store and Play Store.

Every screen should be visually stunning, highly animated, extremely intuitive, and polished with modern 3D glassmorphism, smooth interactions, premium typography, realistic depth, elegant transitions, and a luxury fitness brand identity.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6e198ff3-0ed3-4434-adac-f2b325aa5c74).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
