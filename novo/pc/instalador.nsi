; Instalador do Windows: instala só para quem está usando (não pede senha de administrador), cria atalhos e desinstala limpo.
Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
Name "Quem Lembra de Nara?"
OutFile "${SAIDA}"
InstallDir "$LOCALAPPDATA\Programs\Quem Lembra de Nara"
InstallDirRegKey HKCU "Software\Pavulagem Studios\Quem Lembra de Nara" "Pasta"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
VIProductVersion "${VERSAO}.0"
VIAddVersionKey "ProductName" "Quem Lembra de Nara?"
VIAddVersionKey "CompanyName" "Pavulagem Studios"
VIAddVersionKey "FileDescription" "Instalador de Quem Lembra de Nara?"
VIAddVersionKey "FileVersion" "${VERSAO}"
VIAddVersionKey "LegalCopyright" "Pavulagem Studios"
!define MUI_ICON "${ICONE}"
!define MUI_UNICON "${ICONE}"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\QuemLembraDeNara.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Jogar agora"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\QuemLembraDeNara"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "O jogo precisa do Windows 10 ou mais novo, de 64 bits." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section
  SetOutPath "$INSTDIR"
  File /r "${PASTA}/*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\Quem Lembra de Nara.lnk" "$INSTDIR\QuemLembraDeNara.exe"
  CreateShortcut "$DESKTOP\Quem Lembra de Nara.lnk" "$INSTDIR\QuemLembraDeNara.exe"
  WriteRegStr HKCU "Software\Pavulagem Studios\Quem Lembra de Nara" "Pasta" "$INSTDIR"
  WriteRegStr HKCU "${REG}" "DisplayName" "Quem Lembra de Nara?"
  WriteRegStr HKCU "${REG}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${REG}" "Publisher" "Pavulagem Studios"
  WriteRegStr HKCU "${REG}" "DisplayIcon" "$INSTDIR\QuemLembraDeNara.exe"
  WriteRegStr HKCU "${REG}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${REG}" "NoModify" 1
  WriteRegDWORD HKCU "${REG}" "NoRepair" 1
SectionEnd

; Tira só o que o instalador pôs. Os jogos salvos (em AppData\Roaming) ficam, para quem instalar de novo.
Section "Uninstall"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\*.dat"
  Delete "$INSTDIR\*.json"
  Delete "$INSTDIR\LICENSE*"
  Delete "$INSTDIR\version"
  Delete "$INSTDIR\QuemLembraDeNara.exe"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Quem Lembra de Nara.lnk"
  Delete "$DESKTOP\Quem Lembra de Nara.lnk"
  DeleteRegKey HKCU "${REG}"
  DeleteRegKey HKCU "Software\Pavulagem Studios\Quem Lembra de Nara"
SectionEnd
