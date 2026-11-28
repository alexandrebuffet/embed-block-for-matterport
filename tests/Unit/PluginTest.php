<?php

namespace EmbedBlockForMatterport\Tests\Unit;

use Brain\Monkey;
use Brain\Monkey\Functions;
use Mockery\Adapter\Phpunit\MockeryPHPUnitIntegration;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

use function EmbedBlockForMatterport\add_oembed_provider;
use function EmbedBlockForMatterport\enqueue_block_editor_assets;

final class PluginTest extends TestCase {

	// Counts the Brain Monkey expectations as assertions.
	use MockeryPHPUnitIntegration;

	private const FIXTURES = __DIR__ . '/../fixtures/';

	protected function setUp(): void {
		parent::setUp();
		Monkey\setUp();
		// add_action() comes from Brain Monkey, defined once setUp() ran.
		require_once dirname( __DIR__, 2 ) . '/embed-block-for-matterport.php';
	}

	protected function tearDown(): void {
		Monkey\tearDown();
		parent::tearDown();
	}

	/**
	 * Same URLs as the patterns of the block variation (see its JS test).
	 */
	public static function urls(): array {
		return array(
			'https'           => array( 'https://my.matterport.com/show/?m=z3vnVcTYEAW', true ),
			'http'            => array( 'http://my.matterport.com/show/?m=z3vnVcTYEAW', true ),
			'www'             => array( 'https://www.my.matterport.com/show/?m=z3vnVcTYEAW', true ),
			'extra parameter' => array( 'https://my.matterport.com/show/?m=z3vnVcTYEAW&play=1', true ),
			'uppercase'       => array( 'HTTPS://MY.MATTERPORT.COM/show/?m=z3vnVcTYEAW', true ),
			'marketing site'  => array( 'https://matterport.com/discover', false ),
			'no slash'        => array( 'https://my.matterport.com/show?m=z3vnVcTYEAW', false ),
			'models path'     => array( 'https://my.matterport.com/models/z3vnVcTYEAW', false ),
			'another site'    => array( 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', false ),
		);
	}

	#[DataProvider( 'urls' )]
	public function test_registers_the_matterport_oembed_provider( string $url, bool $expected ): void {
		$provider = null;
		Functions\expect( 'wp_oembed_add_provider' )
			->once()
			->andReturnUsing(
				function ( ...$args ) use ( &$provider ) {
					$provider = $args;
				}
			);

		add_oembed_provider();

		list( $format, $endpoint, $is_regex ) = $provider;
		$this->assertSame( 'https://my.matterport.com/api/v1/models/oembed/', $endpoint );
		$this->assertTrue( $is_regex );
		$this->assertSame( $expected, 1 === preg_match( $format, $url ) );
	}

	public function test_enqueues_the_editor_script_with_its_build_dependencies(): void {
		Functions\when( 'plugin_dir_path' )->justReturn( self::FIXTURES . 'with-build/' );
		Functions\when( 'plugin_dir_url' )->justReturn( 'https://example.test/plugin/' );
		Functions\expect( 'wp_enqueue_script' )
			->once()
			->with(
				'embed-block-for-matterport-block-editor-script',
				'https://example.test/plugin/build/block-editor.js',
				array( 'wp-blocks', 'wp-hooks' ),
				'abc123',
				true
			);
		Functions\expect( 'wp_set_script_translations' )
			->once()
			->with( 'embed-block-for-matterport-block-editor-script', 'embed-block-for-matterport' );

		enqueue_block_editor_assets();
	}

	public function test_enqueues_nothing_without_a_build(): void {
		Functions\when( 'plugin_dir_path' )->justReturn( self::FIXTURES . 'without-build/' );
		Functions\expect( 'wp_enqueue_script' )->never();
		Functions\expect( 'wp_set_script_translations' )->never();

		enqueue_block_editor_assets();
	}
}
