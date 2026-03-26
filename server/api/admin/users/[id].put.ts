import { User, VipLevel } from '../../../models'
import { connectMongoDB } from '../../../utils/mongodb'
import { requireAdmin } from '../../../utils/middleware'
import { hashPassword } from '../../../utils/auth'
import mongoose from 'mongoose'

export default defineEventHandler(async (event) => {
  try {
    await requireAdmin(event)
    await connectMongoDB()

    const userId = getRouterParam(event, 'id')
    if (!userId) {
      throw createError({
        statusCode: 400,
        message: 'Thiếu ID người dùng'
      })
    }

    const body = await readBody(event)
    const {
      username,
      role,
      level,
      balance,
      referredBy,
      bankAccount,
      usdtWallet,
      newPassword
    } = body

    const user = await User.findById(userId)
    if (!user) {
      throw createError({
        statusCode: 404,
        message: 'Không tìm thấy người dùng'
      })
    }

    if (username !== undefined) {
      const s = String(username).trim()
      if (s.length < 2) {
        throw createError({
          statusCode: 400,
          message: 'Họ tên phải có ít nhất 2 ký tự'
        })
      }
      user.username = s
    }
    if (role !== undefined) {
      if (role !== 'admin' && role !== 'user') {
        throw createError({ statusCode: 400, message: 'Quyền không hợp lệ' })
      }
      user.role = role
    }
    if (level !== undefined) {
      if (level === null || level === '') {
        user.level = null
      } else {
        const levelId = String(level).trim()
        if (!mongoose.Types.ObjectId.isValid(levelId)) {
          throw createError({ statusCode: 400, message: 'ID cấp độ VIP không hợp lệ' })
        }
        const vipExists = await VipLevel.findById(levelId)
        if (!vipExists) {
          throw createError({ statusCode: 400, message: 'Không tìm thấy cấp độ VIP' })
        }
        user.level = new mongoose.Types.ObjectId(levelId)
      }
    }
    if (balance !== undefined) {
      const n = Number(balance)
      if (typeof n !== 'number' || n < 0 || Number.isNaN(n)) {
        throw createError({ statusCode: 400, message: 'Số dư phải là số không âm' })
      }
      user.balance = n
    }
    if (referredBy !== undefined) {
      user.referredBy = referredBy === '' || referredBy == null ? undefined : String(referredBy).trim()
    }
    if (bankAccount !== undefined) {
      if (bankAccount === null || bankAccount === '') {
        user.bankAccount = undefined
      } else if (typeof bankAccount === 'object') {
        const bn = bankAccount.bankName ? String(bankAccount.bankName).trim() : ''
        const an = bankAccount.accountNumber ? String(bankAccount.accountNumber).trim() : ''
        const ah = bankAccount.accountHolder ? String(bankAccount.accountHolder).trim() : ''
        if (!bn && !an && !ah) {
          user.bankAccount = undefined
        } else {
          user.bankAccount = {
            bankName: bn,
            accountNumber: an,
            accountHolder: ah,
            branch: bankAccount.branch ? String(bankAccount.branch).trim() : undefined
          }
        }
      }
    }
    if (usdtWallet !== undefined) {
      if (usdtWallet === null || usdtWallet === '') {
        user.usdtWallet = undefined
      } else if (typeof usdtWallet === 'object') {
        const addr = usdtWallet.address ? String(usdtWallet.address).trim() : ''
        if (!addr) {
          user.usdtWallet = undefined
        } else {
          const net = usdtWallet.network === 'ERC20' || usdtWallet.network === 'BEP20' ? usdtWallet.network : 'TRC20'
          user.usdtWallet = { address: addr, network: net }
        }
      }
    }
    if (newPassword !== undefined && newPassword !== null && String(newPassword).trim() !== '') {
      const pwd = String(newPassword).trim()
      if (pwd.length < 6) {
        throw createError({ statusCode: 400, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' })
      }
      user.password = await hashPassword(pwd)
    }

    await user.save()

    return {
      success: true,
      message: 'Đã cập nhật thông tin người dùng',
      data: {
        id: user._id.toString(),
        username: user.username,
        role: user.role,
        level: user.level ? user.level.toString() : null,
        balance: user.balance
      }
    }
  } catch (error: any) {
    if (error.statusCode) {
      throw error
    }
    console.error('Update user error:', error)
    throw createError({
      statusCode: 500,
      message: error.message || 'Có lỗi xảy ra khi cập nhật người dùng'
    })
  }
})
