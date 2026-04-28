Page({
  data: {
    // 底部tab数据
    bottomTabList: [
      { icon: "⌂", name: "首页", activeClass: "active" },
      { icon: "🪐", name: "看看" },
      { icon: "▣", name: "我家" },
      { icon: "💬", name: "消息" },
      { icon: "😊", name: "个人中心" }
    ],
    // 房源列表数据
    houseList: [
      {
        img: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20villa%20exterior%20with%20red%20lanterns&image_size=landscape_4_3",
        title: "美林湖别墅",
        price: "0元"
      },
      {
        img: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20villa%20with%20car%20in%20driveway&image_size=landscape_4_3",
        title: "碧桂园别墅",
        price: "0元"
      },
      {
        img: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20villa%20with%20stairs%20and%20garden&image_size=landscape_4_3",
        title: "金地花园别墅",
        price: "0元"
      },
      {
        img: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=contemporary%20house%20with%20glass%20facade&image_size=landscape_4_3",
        title: "现代风格别墅",
        price: "0元"
      }
    ],
    imageCount: 0,
    previewImages: []
  },

  onLoad: function () {
    this.loadGalleryImages()
  },

  loadGalleryImages: function () {
    try {
      const images = wx.getStorageSync('houseImages') || []
      this.setData({
        imageCount: images.length,
        previewImages: images.slice(0, 3)
      })
    } catch (e) {
      console.error('加载相册图片失败', e)
    }
  },

  goToGallery: function () {
    wx.navigateTo({
      url: '/pages/gallery/gallery'
    })
  },

  onShow: function () {
    this.loadGalleryImages()
  },

  // 切换底部tab
  switchBottomTab(e) {
    const index = e.currentTarget.dataset.index;
    // 可根据需求实现底部tab跳转逻辑
  }
})