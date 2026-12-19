; Install the application for the current user under %USERPROFILE%\Joplins.
!macro preInit
  SetRegView 64
  WriteRegExpandStr HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation "$PROFILE\Joplins"
  SetRegView 32
  WriteRegExpandStr HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation "$PROFILE\Joplins"
!macroend

; The install path is inside the user's home directory, so the installer is always per-user.
!macro customInstallMode
  StrCpy $isForceMachineInstall "0"
  StrCpy $isForceCurrentInstall "1"
!macroend

!macro customInstall
  CreateDirectory "$PROFILE\Joplins\Vault"
  CreateDirectory "$PROFILE\Joplins\Export"
!macroend

; Vault and Export are inside the installation directory. Protect them when uninstalling or updating.
!macro customRemoveFiles
  IfFileExists "$PROFILE\Joplins-UserDataBackup\*.*" joplins_backup_exists

  CreateDirectory "$PROFILE\Joplins-UserDataBackup"

  IfFileExists "$INSTDIR\Vault\*.*" 0 joplins_no_vault
    ClearErrors
    Rename "$INSTDIR\Vault" "$PROFILE\Joplins-UserDataBackup\Vault"
    IfErrors joplins_preserve_failed
  joplins_no_vault:

  IfFileExists "$INSTDIR\Export\*.*" 0 joplins_no_export
    ClearErrors
    Rename "$INSTDIR\Export" "$PROFILE\Joplins-UserDataBackup\Export"
    IfErrors joplins_preserve_failed
  joplins_no_export:

  SetOutPath $TEMP
  RMDir /r "$INSTDIR"
  CreateDirectory "$INSTDIR"

  IfFileExists "$PROFILE\Joplins-UserDataBackup\Vault\*.*" 0 joplins_no_vault_backup
    ClearErrors
    Rename "$PROFILE\Joplins-UserDataBackup\Vault" "$INSTDIR\Vault"
    IfErrors joplins_restore_failed
  joplins_no_vault_backup:

  IfFileExists "$PROFILE\Joplins-UserDataBackup\Export\*.*" 0 joplins_no_export_backup
    ClearErrors
    Rename "$PROFILE\Joplins-UserDataBackup\Export" "$INSTDIR\Export"
    IfErrors joplins_restore_failed
  joplins_no_export_backup:

  RMDir /r "$PROFILE\Joplins-UserDataBackup"
  RMDir "$INSTDIR"
  Goto joplins_done

  joplins_backup_exists:
    MessageBox MB_ICONSTOP "Could not preserve the Vault and Export folders: $PROFILE\Joplins-UserDataBackup already exists. Move or delete it and try again."
    Abort

  joplins_preserve_failed:
    MessageBox MB_ICONSTOP "Could not move the Vault and Export folders out of the installation directory. Uninstallation was cancelled to protect your data."
    Abort

  joplins_restore_failed:
    MessageBox MB_ICONSTOP "The Vault and Export folders could not be restored to $INSTDIR. They were moved to $PROFILE\Joplins-UserDataBackup."
    Abort

  joplins_done:
!macroend
