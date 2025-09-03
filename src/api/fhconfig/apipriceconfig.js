import request from '@/utils/request'

// 查询轮播图列表
export function listBanner(query) {
  return request({
    url: '/apiprice/list',
    method: 'get',
    params: query
  })
}

// 查询轮播图详细
export function getBanner(id) {
  return request({
    url: '/apiprice/' + id,
    method: 'get'
  })
}

// 查询轮播图详细
export function getCountryList(id) {
  return request({
    url: '/apiprice/getCountryList',
    method: 'get'
  })
}
// 查询轮播图详细
export function getProjectList(id) {
  return request({
    url: '/apiprice/getProjectList',
    method: 'get'
  })
}
// 新增轮播图
export function addBanner(data) {
  return request({
    url: '/apiprice',
    method: 'post',
    data: data
  })
}

// 修改轮播图
export function updateBanner(data) {
  return request({
    url: '/apiprice',
    method: 'put',
    data: data
  })
}

// 删除轮播图
export function delBanner(id) {
  return request({
    url: '/apiprice/' + id,
    method: 'delete'
  })
}
