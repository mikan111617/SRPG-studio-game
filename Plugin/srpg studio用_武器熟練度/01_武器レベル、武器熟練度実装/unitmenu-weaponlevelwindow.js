
/*--------------------------------------------------------------------------
  
  unitmenu-weaponlevelwindow

■概要
  ユニットメニューの下ウインドウに2ページ目を追加します。
  ユニットウインドウの2ページ目に武器(杖)熟練度を表示します。
  
■カスタマイズしたい
  　・立ち絵を表示したい
  　　　→立ち絵表示スクリプトをプラグインに入れた状態であれば、立ち絵を表示することが可能です。

  　　　　本ソースの設定項目にある、立ち絵を表示するか（var isDisplayStatusPicture_WeaponLevelWindow = false;）の部分を
  　　　　var isDisplayStatusPicture_WeaponLevelWindow = true;にすると、立ち絵を表示します。

  　　　　（立ち絵の表示位置や、ウィンドウの手前/奥に表示するかといった設定は、
  　　　　　立ち絵表示スクリプト内の立ち絵表示_ステータス画面.jsでの設定項目を利用して表示するようになっています）

  　・バーゲージを表示したい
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

  　・武器レベルの表示位置を調整したい
　　　　「var WlvHoseiX = 0;」「var WlvHoseiY = 0;」の数字部分を弄って下さい

  　・熟練度バーの表示位置を調整したい
　　　　「var BarHoseiX = -46;」「var BarHoseiY = 14;」の数字部分を弄って下さい

  作成者: CB
  
■更新履歴
  2015/07/03 新規作成
  2015/07/06 杖の熟練度実装に対応
  2015/10/05 ステータス画面で熟練度が表示されないよう修正（作者じゃないけど）
  2015/11/05 1.037対応（作者じゃないけど）
  2016/01/11 1.048対応（作者じゃないけど）
  2016/04/21 立ち絵表示スクリプトを組み込んでいる場合、立ち絵表示が可能となる設定を追加（作者じゃないけど）
  2016/06/09 バーゲージ表示対応（作者じゃないけど）
             ※JukurendoBarフォルダをMaterialフォルダ内にコピーする必要があります。
  2016/08/01 バーゲージ画像を差し替えた場合の設定を簡易に行えるように修正（作者じゃないけど）
  2021/01/13 処理が遅い部分を高速化（作者じゃないけど）
  2021/09/12 武器レベルの表示補正、熟練度バーの表示補正を追加（作者じゃないけど）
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

// 立ち絵を表示するか（true:表示する false:表示しない）
var isDisplayStatusPicture_WeaponLevelWindow = false;

// 熟練度のバーゲージを表示するか（true:表示する false:表示しない）
var useJukurendoBar = true;

var WlvHoseiX = 0;			// 武器レベルの表示補正X
var WlvHoseiY = 0;			// 武器レベルの表示補正Y

var BarHoseiX = -46;		// 熟練度バーの表示補正X（デフォルト-46）
var BarHoseiY = 14;			// 熟練度バーの表示補正Y（デフォルト14）


// 描画用の定義(Materialフォルダ用)
JUKURENDO_BAR_SETTING = {
	  Folder        : 'JukurendoBar'				// Materialフォルダ内に作ったフォルダ名
	, GaugeImg      : 'jukurendo_bar.png'			// バー表示に使う画像ファイル名
	, PicWidth      : 30							// バー画像1枚あたりの幅
	, PicHeight     : 11							// バー画像1枚あたりの高さ
};




//-----------------------------------------
// 以下プログラム
//-----------------------------------------

//-----------------------------
// UnitMenuScreenクラス
//-----------------------------
var alias1 = UnitMenuScreen._configureBottomWindows;
UnitMenuScreen._configureBottomWindows = function(groupArray) {
	alias1.call(this, groupArray);
	
	groupArray.appendWindowObject(UnitMenuBottomSecondWindow, this);
};




//-----------------------------
// UnitMenuBottomSecondWindowクラス
//-----------------------------
//ユニットウインドウの2ページ目に武器熟練度を表示
var UnitMenuBottomSecondWindow = defineObject(BaseMenuBottomWindow,
{
	_unit: null,
	_unitEquipWeapon: null,
	_paramValue: [],
	
	changeUnitMenuTarget: function(unit) {
		this._unit = unit;
		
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
	},
	
	drawWindowContent: function(x, y) {
		this._drawUnitWeaponLv(x, y);
		
		// 立ち絵を表示する為の処理
		if( isDisplayStatusPicture_WeaponLevelWindow == true && typeof StatusPicture_DispUpperClass !== 'undefined' ) {
			var cls_LH = ClassRank.LOW;		// デフォルトは下級職
			
			// 上級職になると違う立ち絵を表示する設定が有効な場合、現在のクラスが下級か上級かを設定
			if( StatusPicture_DispUpperClass == true ) {
				cls_LH = this._unit.getClass().getClassRank();
			}
			
			// 立ち絵の描画処理
			if( StatusPictureIsFront == true ) {
				var idx = ContentRenderer.calcPercentIndex(this._unit, StatusPicture_PercentTbl);
				
				ContentRenderer.drawUnitImage(StatusPicture_X, StatusPicture_Y, this._unit, StatusPicture_ID[cls_LH][idx], StatusPictureRev, StatusPictureAlpha);
			}
		}
	},
	
	_drawUnitWeaponLv: function(xBase, yBase) {
		var i, c, ParamName, ParamValue;
		var unit = this._unit;
		var textui_name = this._getWindowTextUI_Name();
		var color_name = textui_name.getColor();
		var font_name = textui_name.getFont();
		var textui_param = this._getWindowTextUI_Param();
		var color_param = textui_param.getColor();
		var font_param = textui_param.getFont();
		var length = this._getUnitTextLength();
		var x = xBase + 15;
		var y = yBase + 7;
		var xspace = 0;
		var yspace = 0;
		var col = 4;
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
			
			xspace += 40;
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
				pic.drawParts(x + xspace+BarHoseiX, y + yspace+BarHoseiY, 0, index * barH, barW, barH);
			}
			
			if(c % col === 0) {
				xspace = 0;
				yspace += 30;
			} else {
				xspace += 55;
			}
		}
		
	},
	
	_isWeaponTypeEquiped: function(unit, paramname) {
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
	},
	
	_isWandTypeEquiped: function(unit) {
		if( unit.getClass().getClassOption() & ClassOptionFlag.WAND ) {
			return true;
		}
		
		if( typeof ItemControl.isWandEquipedEx !== 'undefined' && ItemControl.isWandEquipedEx(unit) ) {
			return true;
		}
		
		return false;
	},
	
	_getWindowTextUI_Name: function() {
		return root.queryTextUI('infowindow_title');
	},
	
	_getWindowTextUI_Param: function() {
		return root.queryTextUI('default_window');
	},
	
	_getUnitTextLength: function() {
		return 180;
	}
}
);


})();
