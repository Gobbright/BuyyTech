import User from '../models/User/User.js'

const ADMIN_USERS = [
  {
    name: 'Super Admin',
    email: 'admin@buyytech.com',
    phone: '9876543210',
    address: 'Buyy Tech HQ, Chennai, Tamil Nadu',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    name: 'Manager',
    email: 'manager@buyytech.com',
    phone: '9876543211',
    address: 'Buyy Tech Manager Office, Chennai, Tamil Nadu',
    password: 'Manage@123',
    role: 'admin',
  },
  {
    name: 'Staff',
    email: 'staff@buyytech.com',
    phone: '9876543212',
    address: 'Buyy Tech Staff Desk, Chennai, Tamil Nadu',
    password: 'Staff@123',
    role: 'admin',
  },
]

export default async function seedAdmin() {
  for (const admin of ADMIN_USERS) {
    const existing = await User.findOne({ email: admin.email })
    if (!existing) {
      await User.create(admin)
      console.log(`Admin created: ${admin.email}`)
    } else {
      let changed = false
      if (existing.role !== 'admin') { existing.role = 'admin'; changed = true }
      if (existing.name !== admin.name) { existing.name = admin.name; changed = true }
      if (existing.phone !== admin.phone) { existing.phone = admin.phone; changed = true }
      if (existing.address !== admin.address) { existing.address = admin.address; changed = true }
      if (!existing.emailVerified) { existing.emailVerified = true; changed = true }
      if (changed) { await existing.save(); console.log(`Admin updated: ${admin.email}`) }
    }
  }
}
