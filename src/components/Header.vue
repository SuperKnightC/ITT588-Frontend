<template>
  <header class="top-header">
    <div class="header-title">
      <h2>Campus Service Queue</h2>
      <p>Manage your campus services and appointments</p>
    </div>

    <div class="profile-section">
      <button class="notification-btn" aria-label="Notifications">♧</button>

      <div class="profile">
        <div class="profile-avatar">U</div>
        <div class="profile-info">
          <h4>Student User</h4>
          <p>Student</p>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.top-header {
  min-height: 85px;
  padding: 16px 28px;
  background: white;
  border-bottom: 1px solid #e5e9ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title h2 {
  font-size: 17px;
  color: #183746;
  margin-bottom: 5px;
}

.header-title p {
  font-size: 11px;
  color: #77858d;
}

.profile-section {
  display: flex;
  align-items: center;
  gap: 22px;
}

.notification-btn {
  border: none;
  background: #f1f5f7;
  border-radius: 50%;
  width: 35px;
  height: 35px;
  cursor: pointer;
}

.profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.profile-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #dceaf2;
  color: #164b61;
  display: grid;
  place-items: center;
  font-weight: bold;
}

.profile-info h4 {
  font-size: 12px;
  color: #183746;
}

.profile-info p {
  font-size: 10px;
  color: #77858d;
}

@media (max-width: 600px) {
  .top-header {
    padding: 14px;
  }

  .header-title p {
    display: none;
  }

  .profile-info {
    display: none;
  }
}
</style>
