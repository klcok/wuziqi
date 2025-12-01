# Git 全局配置完成

## 已完成的配置

### 1. Git 全局用户配置
✅ **用户名**: cnbttv
```bash
git config --global user.name "cnbttv"
```

✅ **邮箱**: klcok@qq.com
```bash
git config --global user.email "klcok@qq.com"
```

✅ **凭据管理器**: Windows 凭据管理器
```bash
git config --global credential.helper manager
```

### 2. Windows 凭据管理器设置

#### cnb.cool 平台
✅ 已添加凭据
- **服务器**: git:https://cnb.cool
- **用户名**: cnbttv
- **访问令牌**: 3a*** (已部分隐藏)

#### GitHub 平台
✅ 已添加凭据
- **服务器**: git:https://github.com
- **用户名**: klcok
- **访问令牌**: ghp_*** (已部分隐藏)

### 3. 验证结果

✅ Git 配置验证成功
- 用户名和邮箱已正确设置
- 凭据管理器已配置为 manager
- 两个平台的凭据已添加到 Windows 凭据管理器

### 4. 如何使用

#### 克隆私有仓库 (cnb.cool)
```bash
git clone https://cnb.cool/your-repo.git
```

#### 克隆私有仓库 (GitHub)
```bash
git clone https://github.com/your-repo.git
```

#### 推送代码
Git 会自动使用 Windows 凭据管理器中保存的用户名和令牌进行身份验证，无需手动输入。

### 5. 注意事项

- 访问令牌已安全存储在 Windows 凭据管理器中
- 在未来更换访问令牌时，需要重新运行 cmdkey 命令更新
- 如果遇到凭据问题，可以使用 `cmdkey /delete` 删除特定凭据后重新添加

### 6. 配置文件位置
Git 全局配置文件位于：
- `%USERPROFILE%\.gitconfig`

### 7. 如需修改配置
```bash
# 修改用户名
git config --global user.name "新用户名"

# 修改邮箱
git config --global user.email "新邮箱@example.com"

# 修改凭据管理器
git config --global credential.helper manager
```