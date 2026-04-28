Page({
  data: {
    phone: '',
    code: '',
    account: '',
    password: '',
    loginType: 'phone',
    isSendingCode: false,
    codeCountdown: 0,
    isLoggedIn: false,
    userInfo: {}
  },

  onLoad() {
    this.checkLoginStatus()
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.phone) {
      this.setData({ isLoggedIn: true, userInfo })
    }
  },

  phoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  codeInput(e) {
    this.setData({ code: e.detail.value })
  },

  accountInput(e) {
    this.setData({ account: e.detail.value })
  },

  passwordInput(e) {
    this.setData({ password: e.detail.value })
  },

  switchLoginType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({ loginType: type })
  },

  sendCode() {
    const phone = this.data.phone
    if (!phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    this.setData({ isSendingCode: true, codeCountdown: 60 })
    wx.showToast({ title: '验证码已发送', icon: 'success' })

    const timer = setInterval(() => {
      const countdown = this.data.codeCountdown - 1
      this.setData({ codeCountdown: countdown })
      if (countdown <= 0) {
        clearInterval(timer)
        this.setData({ isSendingCode: false })
      }
    }, 1000)
  },

  loginWithPhone() {
    const { phone, code } = this.data
    
    if (!phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!code) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }

    wx.showLoading({ title: '登录中...' })

    setTimeout(() => {
      wx.hideLoading()
      
      const userInfo = {
        phone: phone,
        name: '',
        avatar: '',
        company: '',
        desc: '',
        loginTime: new Date().toISOString()
      }
      
      wx.setStorageSync('userInfo', userInfo)
      this.setData({ isLoggedIn: true, userInfo })
      
      wx.showToast({ title: '登录成功', icon: 'success' })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }, 800)
  },

  loginWithWechat() {
    wx.showLoading({ title: '微信登录中...' })

    wx.login({
      success: (res) => {
        if (res.code) {
          setTimeout(() => {
            wx.hideLoading()
            
            wx.getUserProfile({
              desc: '用于完善会员资料',
              success: (userRes) => {
                const userInfo = {
                  phone: '13800138000',
                  name: userRes.userInfo.nickName,
                  avatar: userRes.userInfo.avatarUrl,
                  company: '',
                  desc: '',
                  loginTime: new Date().toISOString()
                }
                
                wx.setStorageSync('userInfo', userInfo)
                this.setData({ isLoggedIn: true, userInfo })
                
                wx.showToast({ title: '登录成功', icon: 'success' })
                
                setTimeout(() => {
                  wx.navigateBack()
                }, 1500)
              },
              fail: () => {
                wx.showToast({ title: '获取用户信息失败', icon: 'none' })
              }
            })
          }, 800)
        } else {
          wx.hideLoading()
          wx.showToast({ title: '登录失败', icon: 'none' })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '登录失败', icon: 'none' })
      }
    })
  },

  quickLoginWithPhone() {
    wx.showLoading({ title: '获取手机号...' })

    wx.getPhoneNumber({
      success: (res) => {
        wx.hideLoading()
        
        if (res.code) {
          const userInfo = {
            phone: '13800138000',
            name: '',
            avatar: '',
            company: '',
            desc: '',
            loginTime: new Date().toISOString()
          }
          
          wx.setStorageSync('userInfo', userInfo)
          this.setData({ isLoggedIn: true, userInfo })
          
          wx.showToast({ title: '快捷登录成功', icon: 'success' })
          
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: '获取手机号失败', icon: 'none' })
      }
    })
  },

  generateToken() {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substring(2, 15)
    return `token_${timestamp}_${random}`
  },

  loginWithAccount() {
    const { account, password } = this.data
    
    if (!account || !account.trim()) {
      wx.showToast({ title: '请输入账号', icon: 'none' })
      return
    }
    if (!password || !password.trim()) {
      wx.showToast({ title: '请输入密码', icon: 'none' })
      return
    }

    wx.showLoading({ title: '登录中...' })

    setTimeout(() => {
      wx.hideLoading()
      
      const trimmedAccount = account.trim()
      const trimmedPassword = password.trim()
      
      if (trimmedAccount === '1' && trimmedPassword === '1') {
        const token = this.generateToken()
        const userInfo = {
          phone: '13800138001',
          name: '管理员',
          avatar: '',
          company: '',
          desc: '管理员账号',
          loginTime: new Date().toISOString(),
          role: 'admin',
          token: token
        }
        
        wx.setStorageSync('userInfo', userInfo)
        wx.setStorageSync('token', token)
        this.setData({ isLoggedIn: true, userInfo })
        
        wx.showToast({ title: '登录成功', icon: 'success' })
        
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          })
        }, 1500)
      } else {
        wx.showToast({ title: '账号或密码错误', icon: 'none' })
      }
    }, 800)
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          this.setData({ isLoggedIn: false, userInfo: {}, phone: '', code: '' })
          wx.showToast({ title: '已退出登录', icon: 'none' })
        }
      }
    })
  },

  goBack() {
    wx.navigateBack()
  }
})