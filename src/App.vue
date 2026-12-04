<template>
  <a class="skip" href="#main">Skip to content</a>
  <nav aria-label="Main">
    <RouterLink to="/">Home</RouterLink>
    <RouterLink to="/services">Services</RouterLink>
    <RouterLink to="/appointments">My Appointments</RouterLink>
    <RouterLink to="/queue">Queue</RouterLink>
    <RouterLink to="/help">Help</RouterLink>
  </nav>
  <main id="main"><RouterView /></main>
</template>