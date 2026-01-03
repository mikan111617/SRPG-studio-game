
/*--------------------------------------------------------------------------
  
　01熟練度ステータス数取得関数

■概要
以下の関数類を定義しています。

・ステータス画面(移動力表示).jsやLvUp時の熟練度非表示.jsの内部で使用する
　武器熟練度の開始位置取得関数、武器熟練度の終了位置取得関数

・武器タイプ（wtype）や文字パラメータを保持するテーブルの初期化、取得、設定関数。


■更新履歴
  15/10/11 新規作成（作者じゃないけど）
  16/01/11 1.048対応（作者じゃないけど）
  21/09/25 メインステータス数取得.js→01熟練度ステータス数取得関数.jsに名称変更。及び関数追加（作者じゃないけど）


■対応バージョン
　SRPG Studio Version:1.244


■規約
・利用はSRPG Studioを使ったゲームに限ります。
・商用・非商用問いません。フリーです。
・加工等、問題ありません。どんどん改造してください。
・クレジット明記無し　OK
・再配布、転載　OK
・SRPG Studio利用規約は遵守してください。
  
--------------------------------------------------------------------------*/

(function() {


//-----------------------------------------
// 設定
//-----------------------------------------




//-----------------------------------------
// 以下プログラム
//-----------------------------------------
weaponWtypeIndexTbl = [];				// wtypeと対応する能力値のインデックスを格納する配列
weaponParamWordIndexTbl = [];			// wtypeと対応する武器熟練度名を格納する配列
jukurendoParamStartIndex = -1;			// 武器熟練度の開始位置
jukurendoParamEndIndex = -1;			// 武器熟練度の終了位置


//------------------------------
// ParamGroupクラスに追加した独自関数
//------------------------------
// 武器熟練度の開始位置をセット
ParamGroup.setJukurendoStartIndex= function(value) {
		jukurendoStartIndex = value;
};


// 武器熟練度の開始位置を取得
ParamGroup.getJukurendoStartIndex= function() {
		return jukurendoStartIndex;
};


// 武器熟練度の終了位置をセット
ParamGroup.setJukurendoEndIndex= function(value) {
		jukurendoEndIndex = value;
};


// 武器熟練度の終了位置を取得
ParamGroup.getJukurendoEndIndex= function() {
		return jukurendoEndIndex;
};


// 配列初期化（weaponWtypeIndexTbl）
ParamGroup.initWeaponWtypeIndexTbl= function() {
		weaponWtypeIndexTbl = [];
};


// weaponWtypeIndexTbl[wtype]に能力値のインデックスをセット
ParamGroup.setWeaponWtypeIndexTbl= function(wtype, value) {
		weaponWtypeIndexTbl[wtype] = value;
};


// weaponWtypeIndexTbl[wtype]から能力値のインデックスを取得
ParamGroup.getWeaponWtypeIndexTbl= function(wtype) {
		return weaponWtypeIndexTbl[wtype];
};


// 配列初期化（weaponParamWordIndexTbl）
ParamGroup.initWeaponParamWordIndexTbl= function() {
		weaponParamWordIndexTbl = [];
};


// weaponParamWordIndexTbl[wtype]に武器熟練度名をセット
ParamGroup.setWeaponParamWordIndexTbl= function(wtype, value) {
		weaponParamWordIndexTbl[wtype] = value;
};


// weaponParamWordIndexTbl[wtype]から武器熟練度名を取得
ParamGroup.getWeaponParamWordIndexTbl= function(wtype, value) {
		return weaponParamWordIndexTbl[wtype];
};


})();