!ifndef BUILD_UNINSTALLER

!define MUI_BRANDINGTEXT " "

!define MUI_WELCOMEPAGE_TEXT ""

!include "nsDialogs.nsh"
!include "WinMessages.nsh"

Var WelcomeDialog
Var WelcomeBackground
Var WelcomeBackgroundHandle

!macro customInit
    InitPluginsDir
    File /oname=$PLUGINSDIR\welcome-background.bmp "${BUILD_RESOURCES_DIR}\welcome-background.bmp"
!macroend

!macro customWelcomePage
    Page custom LionSoftWelcomeCreate LionSoftWelcomeLeave
!macroend

Function LionSoftWelcomeCreate

    nsDialogs::Create 1044
    Pop $WelcomeDialog

    StrCmp $WelcomeDialog error 0 +2
        Abort

    SetCtlColors $WelcomeDialog 0xFFFFFF 0x06111F

    ${NSD_CreateBitmap} 0u 0u 100% 100% ""
    Pop $WelcomeBackground

    ${NSD_SetBitmap} $WelcomeBackground "$PLUGINSDIR\welcome-background.bmp" $WelcomeBackgroundHandle

    nsDialogs::Show

    ${NSD_FreeBitmap} $WelcomeBackgroundHandle

FunctionEnd

Function LionSoftWelcomeLeave
FunctionEnd

!endif