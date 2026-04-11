Page({
  data: {
    cities: [
      '广州', '深圳', '佛山', '东莞', '珠海', '中山', '惠州',
      '汕头', '江门', '湛江', '茂名', '肇庆', '清远', '潮州',
      '揭阳', '汕尾', '韶关', '梅州', '阳江', '河源', '云浮'
    ],
    filteredCities: []
  },

  onLoad() {
    this.setData({
      filteredCities: this.data.cities
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 搜索城市
  searchInput(e) {
    const keyword = e.detail.value
    if (keyword) {
      const filtered = this.data.cities.filter(city => {
        return city.includes(keyword)
      })
      this.setData({
        filteredCities: filtered
      })
    } else {
      this.setData({
        filteredCities: this.data.cities
      })
    }
  },

  // 选择城市
  selectCity(e) {
    const city = e.currentTarget.dataset.city
    // 传递选择的城市回上一页
    const pages = getCurrentPages()
    const prevPage = pages[pages.length - 2]
    prevPage.setData({
      currentCity: city
    })
    wx.navigateBack()
  }
})