const cloud = require('wx-server-sdk')
const axios = require('axios')

cloud.init()
const db = cloud.database()

exports.main = async (event) => {
  const { title, price, desc } = event

  try {
    // 1️⃣ AI生成图片（这里用你的接口）
    const imgUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(title)}&image_size=square`

    // 2️⃣ 下载图片
    const res = await axios({
      url: imgUrl,
      responseType: 'arraybuffer'
    })

    // 3️⃣ 上传云存储
    const cloudPath = `house/${Date.now()}.png`
    const uploadRes = await cloud.uploadFile({
      cloudPath,
      fileContent: res.data
    })

    const fileID = uploadRes.fileID

    // 4️⃣ 写入数据库
    const dbRes = await db.collection('houses').add({
      data: {
            title,
            price,
            desc,
            images: [fileID],
            area: 89,
            layout: "2室1厅",
            tags: ["地铁", "精装"],
            createTime: new Date()
          }
    })

    return {
      success: true,
      fileID,
      id: dbRes._id
    }

  } catch (err) {
    return {
      success: false,
      err
    }
  }
}