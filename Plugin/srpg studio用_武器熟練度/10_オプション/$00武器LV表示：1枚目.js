
/*--------------------------------------------------------------------------
  
  00武器LV表示：1枚目
  
■概要
    武器熟練度プラグインで、ステータス画面1枚目に熟練度を表示させることが出来るプラグインです。

■カスタマイズ
  　１．バーゲージを表示したい
　　　　事前準備としてMaterialフォルダへのコピーが必要です。
　　　　　Materialフォルダへ$JukurendoBarフォルダをコピーし、フォルダ名をJukurendoBarに書換えてください。
　　　　　（$JukurendoBarとなっているのは、そのままプラグインフォルダに突っ込まれてエラーになるのを防ぐためです）

　　　　その上で本ソース内の「var useJukurendoBar = false;」のfalseをtrueに書き換えてください。

　　　　※バー画像の仕様
　　　　　　幅30ピクセル、高さ11ピクセルの画像を縦に11枚描画してあります。
　　　　　　これは上から順に熟練度が次のレベルまで0%、10%、20%、30%、40%、50%、60%、70%、80%、90%、100%分溜まっている時の画像になっています。

　　　　　　なお、バー画像の幅や高さ、画像名は変更が可能です。

　　　　　　『バー画像1枚当たりの幅を変えたい場合』
　　　　　　　　JUKURENDO_BAR_SETTINGの中のPicWidth: 30の部分を画像1枚当たりの幅に合わせて変更してください。

　　　　　　『バー画像1枚当たりの高さを変えたい場合』
　　　　　　　　JUKURENDO_BAR_SETTINGの中のPicHeight: 11の部分を画像1枚当たりの高さに合わせて変更してください。

　　　　　　『バー画像のファイル名を変えたい場合』
　　　　　　　　JUKURENDO_BAR_SETTINGの中のGaugeImg: 'jukurendo_bar.png'の「jukurendo_bar.png」を変えたいファイル名に変更してください。
　　　　　　　　そして画像をMaterial\JukurendoBarフォルダの中へ入れてください。

  　２．武器熟練度の表示位置を変えたい
　　　　→「var WeaponLvHoseiX = 0;」「var WeaponLvHoseiY = 212;」の数値を変えて下さい

  　３．一行に並べる武器熟練度の数を変えたい
　　　　→「var WeaponLvCol = 6;」の数値を変えて下さい

  　４．高さや幅を調整したい
　　　　→「var WeaponLvColmnHeight = 30;」「var WeaponLvNameWidth = 20;」「var JukurendoBarWidth = 45;」の数値を変えて下さい

  　５．武器レベルの表示位置を調整したい
　　　　→「var WlvHoseiX = 10;」「var WlvHoseiY = 0;」の数字部分を弄って下さい

  　６．熟練度バーの表示位置を調整したい
　　　　→「var BarHoseiX = -3;」「var BarHoseiY = 14;」の数字部分を弄って下さい


■更新履歴
  2020/05/06 新規作成
  2021/01/12 処理が遅い部分を高速化（作者じゃないけど）
  2021/01/13 一般公開（作者じゃないけど）
  2021/09/22 武器レベルの表示補正、熟練度バーの表示補正を追加（作者じゃないけど）
             00_武器タイプ：杖を増やす.jsとの併用に対応（作者じゃないけど）
  2021/09/25 簡易化に伴い一部関数呼び出しを変更（作者じゃないけど）
  2023/05/25 スキル：○○装備との併用対応 ※スキル：○○装備.jsの方が武器熟練度プラグインよりも先に読み込まれるようにして下さい
  2023/05/27 スキル：○○装備の杖との併用対応 ※使用出来る杖を複数種類に分けた場合の動作は保証しません


■対応バージョン
　SRPG Studio Version:1.282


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

// 熟練度のバーゲージを表示するか（true:表示する false:表示しない）
var useJukurendoBar = true;


// 描画用の定義(Materialフォルダ用)
JUKURENDO_BAR_SETTING = {
	  Folder        : 'JukurendoBar'				// Materialフォルダ内に作ったフォルダ名
	, GaugeImg      : 'jukurendo_bar.png'			// バー表示に使う画像ファイル名
	, PicWidth      : 30							// バー画像1枚あたりの幅
	, PicHeight     : 11							// バー画像1枚あたりの高さ
};


var WeaponLvHoseiX = 0;								// 武器レベルの表示位置補正X座標
var WeaponLvHoseiY = 212;							// 武器レベルの表示位置補正Y座標

var WeaponLvCol = 6;								// 1行に武器レベルを幾つ並べるか

var WeaponLvColmnHeight = 30;						// 武器レベル1行の高さ
var WeaponLvNameWidth = 20;							// 武器レベル表示 名称部分の幅 20
var JukurendoBarWidth = 45;							// 武器レベル表示 熟練度LVの文字部分の幅

var WlvHoseiX = 10;									// 武器レベルのアルファベット表示補正X（デフォルト10）
var WlvHoseiY = 0;									// 武器レベルのアルファベット表示補正Y（デフォルト0）

var BarHoseiX = -3;									// 熟練度バーの表示補正X（デフォルト-3）
var BarHoseiY = 14;									// 熟練度バーの表示補正Y（デフォルト14）




//-----------------------------------------
// 以下プログラム
//-----------------------------------------
var WeaponLvTextLength = 180;						// テキスト幅（通常は弄らなくてOKです）

//-----------------------------
// UnitMenuBottomWindowクラス
//-----------------------------
var alias00 = UnitMenuBottomWindow.changeUnitMenuTarget;
UnitMenuBottomWindow.changeUnitMenuTarget= function(unit) {
		alias00.call(this, unit);
		
		this._unitEquipWeapon = ItemControl.getEquippedWeapon(unit);
		
		this._paramValue = [];
		this._paramName = [];
		this._isEquip = [];
		this._isWand = [];
		
		var count = ParamGroup.getJukurendoEndIndex();
		var i = ParamGroup.getJukurendoStartIndex();	// 移動力の次のパラメータ位置を取得し、iに入れる
		var ParamName;
		for (; i < count; i++){
			this._paramValue[i] = ParamGroup.getClassUnitValue(unit, i) + ParamGroup.getUnitTotalParamBonus(unit, i, this._unitEquipWeapon)
			ParamName = ParamGroup.getParameterName(i);
			this._paramName[i] = ParamName;
			this._isEquip[i] = this._isWeaponTypeEquiped(unit, ParamName);
			this._isWand[i] = false;
			if( typeof ParamGroup._objectArray[i].isWand !== 'undefined' ) {
				this._isWand[i] = ParamGroup._objectArray[i].isWand();
			}
		}
		
		this._extraWandArray = null;
		if( typeof isWandTypeExtra !== 'undefined' ) {
			this._extraWandArray = WandChecker.getExtraWandArray(unit.getClass());
		}
}


var alias01 = UnitMenuBottomWindow.drawWindowContent;
UnitMenuBottomWindow.drawWindowContent= function(x, y) {
		alias01.call(this, x, y);
		
		this._drawUnitWeaponLv(x+WeaponLvHoseiX, y+WeaponLvHoseiY);
}


//ユニットウインドウの2ページ目に武器熟練度を表示
UnitMenuBottomWindow._drawUnitWeaponLv= function(xBase, yBase) {
		var i, c, ParamName, ParamValue;
		var unit = this._unit;
		var textui_name = root.queryTextUI('infowindow_title');
		var color_name = textui_name.getColor();
		var font_name = textui_name.getFont();
		var textui_param = root.queryTextUI('default_window');
		var color_param = textui_param.getColor();
		var font_param = textui_param.getFont();
		var length = WeaponLvTextLength;
		var x = xBase + 15;
		var y = yBase + 7;
		var xspace = 0;
		var yspace = 0;
		var col = WeaponLvCol;
		var weapon = this._unitEquipWeapon; 
		var count = ParamGroup.getJukurendoEndIndex();
		var min;
		var max;
		var index;
		var pic = root.getMaterialManager().createImage(JUKURENDO_BAR_SETTING.Folder, JUKURENDO_BAR_SETTING.GaugeImg);
		var barH = JUKURENDO_BAR_SETTING.PicHeight;
		var barW = JUKURENDO_BAR_SETTING.PicWidth;
		
		i = ParamGroup.getJukurendoStartIndex();	// 移動力の次のパラメータ位置を取得し、iに入れる
		
		// HP～移動力を入れないようにして開始する（iには移動力の次のパラメータ位置が入っている）
		for (c = 1, xspace = 0; i < count; i++, c++){
			// パラメータ名（熟練度に対応する武器名）の記述
			ParamName = this._paramName[i];
			TextRenderer.drawText(x + xspace, y + yspace, ParamName, length, color_name, font_name);
			
			// パラメータの値（熟練度の値）の記述
			//  武器が装備可能か調べる
			if(this._isEquip[i]) {
				// 装備可能な場合、ボーナスも加算する
				ParamValue = this._paramValue[i];
				// 熟練度の値に応じて、表示する文字を設定
				text = ItemSentence.WeaponLevel.replaceWeaponLevel(ParamValue);
			} else if(this._isWand[i] && this._isWandTypeEquiped(unit)){
				if( typeof isWandTypeExtra === 'undefined' ) {
					// 杖が使用可能な場合、ボーナスも加算する(杖熟練度を実装していない場合、意味を持たない)
					ParamValue = this._paramValue[i];
					// 熟練度の値に応じて、表示する文字を設定
					text = ItemSentence.WeaponLevel.replaceWeaponLevel(ParamValue);
				}
				else {
					var isDisp = false;
					text = '-';
					
					if( this._extraWandArray !== null ) {
						var wandtype = ParamGroup._objectArray[i].getWandType();
						var cnt;
						var cntmax = this._extraWandArray.length;
						
						for( cnt = 0;cnt < cntmax;cnt++ ) {
							if( wandtype === this._extraWandArray[cnt] ) {
								isDisp = true;
								break;
							}
						}
					}
					else {
						isDisp = true;
					}
					
					if( isDisp === true ) {
						// 杖が使用可能な場合、ボーナスも加算する(杖熟練度を実装していない場合、意味を持たない)
						ParamValue = this._paramValue[i];
						// 熟練度の値に応じて、表示する文字を設定
						text = ItemSentence.WeaponLevel.replaceWeaponLevel(ParamValue);
					}
				}
			} else {
				// 装備できない場合は、'-'を表示
				text = '-';
			}
			
			xspace += WeaponLvNameWidth;
			TextRenderer.drawText(x + xspace + WlvHoseiX, y + yspace + WlvHoseiY, text, length, color_param, font_param);
			
			// useJukurendoBarがtrue、かつ、装備可能な場合、熟練度のバーゲージを表示
			if( useJukurendoBar && text != '-' ) {
				min = ItemSentence.WeaponLevel.getNowWeaponLevelMin(ParamValue);
				max = ItemSentence.WeaponLevel.getNowWeaponLevelMax(ParamValue);
				if( ParamValue >= WLV_S_MaxValue ){
					// 熟練度が上限を超えていればバーゲージを満タン固定にする
					index = 10;
				}
				else {
					// 熟練度が上限でなければ、10%刻みの画像でバーゲージを表示
					index = Math.floor((ParamValue - min) * 10 / (max - min));
				}
				pic.drawParts(x + xspace-WeaponLvNameWidth+BarHoseiX, y + yspace+BarHoseiY, 0, index * barH, barW, barH);
			}
			
			if(c % col === 0) {
				xspace = 0;
				yspace += WeaponLvColmnHeight;
			} else {
				xspace += JukurendoBarWidth;
			}
		}
}


UnitMenuBottomWindow._isWeaponTypeEquiped= function(unit, paramname) {
		var i;
		var list = unit.getClass().getEquipmentWeaponTypeReferenceList();
		var count = list.getTypeCount();
		
		// クラスの装備可能武器のリストに入っているか
		for (i = 0; i < count; i++) {
			if (paramname === list.getTypeData(i).getName()) {
				return true;
			}
		}
		
		if( typeof ItemControl.getWeaponEquipedExArr !== 'undefined' ) {
			var arr = ItemControl.getWeaponEquipedExArr(unit);
			count = arr.length;
			
			for( i = 0;i < count;i++ ) {
				if( paramname === arr[i] ) {
					return true;
				}
			}
		}
		
		return false;
}


UnitMenuBottomWindow._isWandTypeEquiped= function(unit) {
		if( unit.getClass().getClassOption() & ClassOptionFlag.WAND ) {
			return true;
		}
		
		if( typeof ItemControl.isWandEquipedEx !== 'undefined' && ItemControl.isWandEquipedEx(unit) ) {
			return true;
		}
		
		return false;
}


})();
