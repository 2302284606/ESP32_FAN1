App({
  onLaunch() {
    wx.cloud.init({
      env: 'cloud1-0gs9vndsb9e6a341',
      traceUser: true
    })
  }
})