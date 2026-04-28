Page({
  data: {
    articles: [
      {
        title: '置业首选，高明区别刚需两居',
        source: '佛山大数据荐房',
        read: '0.2万',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20building%20exterior%20clean%20architecture&image_size=square'
      },
      {
        title: '爱上花桥的N个理由',
        source: '花桥有贝壳',
        read: '0.2万',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20bridge%20over%20river%20with%20flowers&image_size=square'
      },
      {
        title: '幸福感直线"梯"升！2196台老旧电梯更新！',
        source: '昆西有贝壳',
        read: '10万+',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20elevator%20interior%20clean%20bright&image_size=square'
      },
      {
        title: '内容解读',
        source: '太仓有贝壳',
        read: '0.1万',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20city%20skyline%20at%20dusk&image_size=square'
      },
      {
        title: '两年亏损近70亿元、净资产为负，中交地产拟剥离房地产开发业务',
        source: '澎湃新闻',
        read: '0.1万',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20corporate%20headquarters%20building&image_size=square'
      },
      {
        title: '押一付一，千灯湖租房更轻快',
        source: '佛山大数据荐房',
        read: '',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20interior%20living%20room%20bright&image_size=square'
      }
    ],
    wideArticles: [
      {
        title: '扩容"！商品房"以旧换新"再上新，180平方米以下均可置换',
        desc: '扩容"！商品房"以旧换新"再上新，180平方米以下均可置换',
        source: '太仓有贝壳',
        read: '0.1万',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20real%20estate%20development%20construction&image_size=square'
      }
    ]
  },

  onLoad() {},

  search() {
    wx.showToast({ title: '搜索功能', icon: 'none' })
  },

  goUser() {
    wx.navigateTo({ url: '/pages/agent/agent' })
  },

  viewArticle() {
    wx.showToast({ title: '查看文章详情', icon: 'none' })
  },

  viewSpecial() {
    wx.showToast({ title: '查看安家攻略', icon: 'none' })
  },

  switchTab(e) {
    const index = e.currentTarget.dataset.index
    const tabs = ['/pages/index/index', '/pages/gallery/gallery', '/pages/client/client', '/pages/follow/follow', '/pages/agent/agent']
    if (index !== 1) {
      wx.navigateTo({ url: tabs[index] })
    }
  }
})