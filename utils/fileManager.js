const FILE_MANAGER = wx.getFileSystemManager ? wx.getFileSystemManager() : null

function getFilePath(fileName) {
  if (!wx.env || !wx.env.USER_DATA_PATH) {
    return `wxfile://usr/miniprogramLog/${fileName}`
  }
  return `${wx.env.USER_DATA_PATH}/${fileName}`
}

function readFile(fileName, defaultContent = '{}') {
  return new Promise((resolve, reject) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, using default content')
      try {
        resolve(JSON.parse(defaultContent))
      } catch {
        resolve(defaultContent)
      }
      return
    }

    const filePath = getFilePath(fileName)
    
    FILE_MANAGER.readFile({
      filePath: filePath,
      encoding: 'utf8',
      success: (res) => {
        try {
          const data = JSON.parse(res.data)
          resolve(data)
        } catch (e) {
          console.warn(`Failed to parse JSON from ${fileName}:`, e)
          resolve(res.data)
        }
      },
      fail: (err) => {
        console.warn(`File ${fileName} not found, creating with default content`)
        writeFile(fileName, defaultContent).then(() => {
          try {
            resolve(JSON.parse(defaultContent))
          } catch {
            resolve(defaultContent)
          }
        }).catch((writeErr) => {
          console.error(`Failed to create ${fileName}:`, writeErr)
          try {
            resolve(JSON.parse(defaultContent))
          } catch {
            resolve(defaultContent)
          }
        })
      }
    })
  })
}

function writeFile(fileName, content) {
  return new Promise((resolve, reject) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, skipping write')
      resolve()
      return
    }

    const filePath = getFilePath(fileName)
    const data = typeof content === 'string' ? content : JSON.stringify(content)
    
    FILE_MANAGER.writeFile({
      filePath: filePath,
      data: data,
      encoding: 'utf8',
      success: () => {
        resolve()
      },
      fail: (err) => {
        console.error(`Failed to write ${fileName}:`, err)
        reject(err)
      }
    })
  })
}

function ensureFileExists(fileName, defaultContent = '{}') {
  return new Promise((resolve) => {
    if (!FILE_MANAGER) {
      resolve()
      return
    }

    const filePath = getFilePath(fileName)
    
    FILE_MANAGER.access({
      path: filePath,
      success: () => {
        resolve()
      },
      fail: () => {
        writeFile(fileName, defaultContent).then(resolve).catch(() => resolve())
      }
    })
  })
}

function appendFile(fileName, content) {
  return new Promise((resolve, reject) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, skipping append')
      resolve()
      return
    }

    const filePath = getFilePath(fileName)
    const logContent = typeof content === 'string' ? content : JSON.stringify(content) + '\n'
    
    FILE_MANAGER.appendFile({
      filePath: filePath,
      data: logContent,
      encoding: 'utf8',
      success: () => {
        resolve()
      },
      fail: (err) => {
        console.warn(`Failed to append to ${fileName}, creating new file`)
        writeFile(fileName, logContent).then(resolve).catch(reject)
      }
    })
  })
}

function deleteFile(fileName) {
  return new Promise((resolve, reject) => {
    if (!FILE_MANAGER) {
      console.warn('getFileSystemManager is not available, skipping delete')
      resolve()
      return
    }

    const filePath = getFilePath(fileName)
    
    FILE_MANAGER.unlink({
      filePath: filePath,
      success: () => {
        resolve()
      },
      fail: (err) => {
        console.warn(`Failed to delete ${fileName}:`, err)
        resolve()
      }
    })
  })
}

module.exports = {
  readFile,
  writeFile,
  ensureFileExists,
  appendFile,
  deleteFile,
  getFilePath
}