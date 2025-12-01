# 安装 Windows 包管理器 (winget) 指南

## 已完成的任务
✅ **Git 已成功安装** (版本 2.52.0.windows.1)

## 安装 winget 的步骤

### 方法 1：从 Microsoft Store 安装 (推荐)
1. 打开 Microsoft Store 应用
2. 搜索 "App Installer"
3. 点击"获取"或"安装"按钮
4. 安装完成后，winget 将自动添加到系统路径

### 方法 2：手动下载安装
1. 访问 Microsoft 官方发布页面：
   [https://github.com/microsoft/winget-cli/releases](https://github.com/microsoft/winget-cli/releases)
2. 下载最新版本的 `.msixbundle` 文件
3. 双击下载的文件进行安装

### 方法 3：通过 PowerShell 脚本安装
1. 以管理员身份打开 PowerShell
2. 运行以下命令：
   ```powershell
   # 下载并安装 winget
   $ProgressPreference = 'SilentlyContinue'
   $webClient = New-Object System.Net.WebClient
   $webClient.DownloadFile('https://github.com/microsoft/winget-cli/releases/download/v1.6.3482/Microsoft.DesktopAppInstaller_8wekyb3d8bbwe.msixbundle', 'winget.msixbundle')
   Add-AppxPackage -Path 'winget.msixbundle'
   ```

### 方法 4：启用 Windows 功能
对于某些 Windows 版本，winget 可能需要启用 Windows 功能：
1. 以管理员身份打开 PowerShell
2. 运行：
   ```powershell
   Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux
   ```

## 验证安装
安装完成后，重启 PowerShell 并运行：
```powershell
winget --version
```

## 使用 winget 安装 Git (备选方案)
如果 winget 成功安装，您可以使用以下命令安装 Git：
```powershell
winget install --id Git.Git -e --source winget
```

## 备注
- winget 需要 Windows 10 1709 (版本 16299) 或更高版本
- 某些企业版 Windows 可能需要通过其他方式安装
- 安装后可能需要重启 PowerShell 才能使 winget 可用