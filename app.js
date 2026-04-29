const { initAdExtFile } = require('./utils/adFileManager.js')

App({
  onLaunch() {
    console.log('[App] onLaunch 开始执行')
    try {
      wx.cloud.init({
        env: 'cloud1-0gs9vndsb9e6a341',
        traceUser: true
      })
      console.log('[App] 云开发初始化成功')
    } catch (e) {
      console.error('[App] 云开发初始化失败:', e)
    }

    this.initAdFiles()
  },

  initAdFiles() {
    console.log('[App] 初始化广告扩展文件')
    initAdExtFile().then(() => {
      console.log('[App] 广告扩展文件初始化完成')
    }).catch((err) => {
      console.warn('[App] 广告扩展文件初始化失败:', err)
    })
  },

  onShow() {
    console.log('[App] onShow 执行')
  },

  onHide() {
    console.log('[App] onHide 执行')
  }
})