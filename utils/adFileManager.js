const FILE_MANAGER = wx.getFileSystemManager ? wx.getFileSystemManager() : null

const AD_EXT_FILE_PATH = 'wxfile://ad/interstitialAdExtInfo.txt'

function getAdExtInfo() {
  return new Promise((resolve) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, using default ad ext info')
      resolve({ lastShow: null })
      return
    }

    FILE_MANAGER.access({
      path: AD_EXT_FILE_PATH,
      success: () => {
        FILE_MANAGER.readFile({
          filePath: AD_EXT_FILE_PATH,
          encoding: 'utf8',
          success: (res) => {
            try {
              const data = JSON.parse(res.data)
              console.log('广告扩展文件读取成功:', data)
              resolve(data)
            } catch (e) {
              console.warn('广告扩展文件JSON解析失败:', e)
              initAdExtFile().then(() => {
                resolve({ lastShow: null })
              }).catch(() => {
                resolve({ lastShow: null })
              })
            }
          },
          fail: (err) => {
            console.warn('广告扩展文件读取失败:', err)
            initAdExtFile().then(() => {
              resolve({ lastShow: null })
            }).catch(() => {
              resolve({ lastShow: null })
            })
          }
        })
      },
      fail: (err) => {
        console.warn('广告扩展文件不存在，初始化默认值:', err)
        initAdExtFile().then(() => {
          resolve({ lastShow: null })
        }).catch(() => {
          resolve({ lastShow: null })
        })
      }
    })
  })
}

function initAdExtFile() {
  return new Promise((resolve, reject) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, skipping init')
      resolve()
      return
    }

    FILE_MANAGER.writeFile({
      filePath: AD_EXT_FILE_PATH,
      data: JSON.stringify({ lastShow: null }),
      encoding: 'utf8',
      success: () => {
        console.log('广告扩展文件初始化成功')
        resolve()
      },
      fail: (err) => {
        console.error('写入广告文件失败:', err)
        reject(err)
      }
    })
  })
}

function updateAdExtInfo(data) {
  return new Promise((resolve, reject) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, skipping update')
      resolve()
      return
    }

    getAdExtInfo().then((currentData) => {
      const newData = { ...currentData, ...data }
      
      FILE_MANAGER.writeFile({
        filePath: AD_EXT_FILE_PATH,
        data: JSON.stringify(newData),
        encoding: 'utf8',
        success: () => {
          console.log('广告扩展文件更新成功:', newData)
          resolve(newData)
        },
        fail: (err) => {
          console.error('更新广告文件失败:', err)
          reject(err)
        }
      })
    }).catch(() => {
      reject(new Error('获取当前广告信息失败'))
    })
  })
}

module.exports = {
  getAdExtInfo,
  initAdExtFile,
  updateAdExtInfo
}